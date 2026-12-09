import { and, eq, inArray } from "drizzle-orm";

import db from "@/index.js";
import redis from "@configs/redis.config.js";
import { requests } from "@schemas/requests.schema";
import { careLinks } from "@schemas/care-links.schema";
import { AppError } from "@utils/general.util.js";

const CACHE_TTL = 300;

type RequestStatus = "pending" | "cancelled" | "completed";

export interface RequestDTO {
  id: string;
  elderId: string;
  taskType: string;
  area: string;
  privateAddress: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
}

interface CreateRequestData {
  taskType: string;
  area: string;
  privateAddress: string;
}

const requestCacheKey = (elderId: string): string =>
  `requests:elder:${elderId}`;

const invalidateRequestCache = async (elderId: string): Promise<void> => {
  try {
    await redis.del(requestCacheKey(elderId));
  } catch (error) {
    console.error("Request cache invalidation failed:", error);
  }
};

const toRequestDTO = (request: typeof requests.$inferSelect): RequestDTO => ({
  id: request.id,
  elderId: request.elderId,
  taskType: request.taskType,
  area: request.area,
  privateAddress: request.privateAddress,
  status: request.status as RequestStatus,
  createdAt: request.createdAt.toISOString(),
  updatedAt: request.updatedAt.toISOString(),
});

/**
 * Create a new assistance request.
 */
export const createRequest = async (
  elderId: string,
  input: CreateRequestData,
): Promise<RequestDTO> => {
  const [createdRequest] = await db
    .insert(requests)
    .values({
      elderId,
      taskType: input.taskType,
      area: input.area,
      privateAddress: input.privateAddress,
      status: "pending",
    })
    .returning();

  if (!createdRequest) {
    throw new AppError("Failed to create assistance request", 500);
  }

  await invalidateRequestCache(elderId);

  return toRequestDTO(createdRequest);
};

/**
 * Get requests visible to the authenticated user.
 *
 * Elderly users: their own requests.
 * Caregivers: requests belonging to elderly users with an approved link.
 */
export const getMyRequests = async (
  profileId: string,
  role: "elderly" | "caregiver",
): Promise<RequestDTO[]> => {
  // Elderly users can use their own cached request list.
  if (role === "elderly") {
    const key = requestCacheKey(profileId);

    try {
      const cached = await redis.get(key);

      if (cached) {
        try {
          return JSON.parse(cached) as RequestDTO[];
        } catch {
          await redis.del(key);
        }
      }
    } catch (error) {
      console.error("Request cache read failed:", error);
    }

    const result = await db
      .select()
      .from(requests)
      .where(eq(requests.elderId, profileId))
      .orderBy(requests.createdAt);

    const data = result.map(toRequestDTO);

    try {
      await redis.set(key, JSON.stringify(data), "EX", CACHE_TTL);
    } catch (error) {
      console.error("Request cache write failed:", error);
    }

    return data;
  }

  // Caregiver access is checked against the current approved links.
  const approvedLinks = await db
    .select({
      elderId: careLinks.elderId,
    })
    .from(careLinks)
    .where(
      and(eq(careLinks.caregiverId, profileId), eq(careLinks.approved, true)),
    );

  const elderIds = approvedLinks.map((link) => link.elderId);

  if (elderIds.length === 0) {
    return [];
  }

  const result = await db
    .select()
    .from(requests)
    .where(inArray(requests.elderId, elderIds))
    .orderBy(requests.createdAt);

  return result.map(toRequestDTO);
};

/**
 * Cancel a pending request owned by the elderly user.
 */
export const cancelRequest = async (
  elderId: string,
  requestId: string,
): Promise<RequestDTO> => {
  const [updatedRequest] = await db
    .update(requests)
    .set({
      status: "cancelled",
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(requests.id, requestId),
        eq(requests.elderId, elderId),
        eq(requests.status, "pending"),
      ),
    )
    .returning();

  if (!updatedRequest) {
    throw new AppError(
      "Pending request not found or you are not authorized to cancel it",
      404,
    );
  }

  await invalidateRequestCache(elderId);

  return toRequestDTO(updatedRequest);
};

export const approveRequest = async (
  caregiverId: string,
  requestId: string,
): Promise<RequestDTO> => {
  // Find the request.
  const [request] = await db
    .select()
    .from(requests)
    .where(eq(requests.id, requestId))
    .limit(1);

  if (!request) {
    throw new AppError("Request not found", 404);
  }

  // Verify that the caregiver has an approved care link.
  const [careLink] = await db
    .select()
    .from(careLinks)
    .where(
      and(
        eq(careLinks.elderId, request.elderId),
        eq(careLinks.caregiverId, caregiverId),
        eq(careLinks.approved, true),
      ),
    )
    .limit(1);

  if (!careLink) {
    throw new AppError("You are not authorized to approve this request", 403);
  }

  if (request.status !== "pending") {
    throw new AppError("Only pending requests can be approved", 409);
  }

  const [updatedRequest] = await db
    .update(requests)
    .set({
      status: "approved",
      updatedAt: new Date(),
    })
    .where(and(eq(requests.id, requestId), eq(requests.status, "pending")))
    .returning();

  if (!updatedRequest) {
    throw new AppError("Request has already been processed", 409);
  }

  await invalidateRequestCache(request.elderId);

  return toRequestDTO(updatedRequest);
};
