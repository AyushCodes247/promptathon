import { and, eq, or } from "drizzle-orm";

import db from "@/index.js";
import redis from "@configs/redis.config.js";
import { profiles } from "@schemas/profiles.schema";
import { careLinks } from "@schemas/care-links.schema";
import { AppError } from "@utils/general.util.js";

const CACHE_TTL = 300;

const cacheKey = (profileId: string): string => `care-links:${profileId}`;

export interface CareLinkDTO {
  elderId: string;
  caregiverId: string;
  approved: boolean;
  createdAt: string;
}

const invalidateCareLinkCache = async (
  ...profileIds: string[]
): Promise<void> => {
  try {
    await redis.del(...profileIds.map(cacheKey));
  } catch (error) {
    console.error("Care link cache invalidation failed:", error);
  }
};

const getProfileById = async (profileId: string) => {
  const profile = await db.query.profiles.findFirst({
    where: eq(profiles.id, profileId),
    columns: {
      id: true,
      role: true,
    },
  });

  return profile;
};

const isDuplicateError = (error: unknown): boolean => {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  const candidate = error as {
    code?: string;
    cause?: { code?: string };
  };

  return candidate.code === "23505" || candidate.cause?.code === "23505";
};

/**
 * Create a pending care link.
 * Only elderly users can initiate a link.
 */
export const createCareLink = async (
  elderId: string,
  caregiverId: string,
): Promise<CareLinkDTO> => {
  const [elder, caregiver] = await Promise.all([
    getProfileById(elderId),
    getProfileById(caregiverId),
  ]);

  if (!elder || elder.role !== "elderly") {
    throw new AppError("Elderly profile not found", 404);
  }

  if (!caregiver || caregiver.role !== "caregiver") {
    throw new AppError("Caregiver profile not found", 404);
  }

  if (elderId === caregiverId) {
    throw new AppError("A user cannot create a care link with themselves", 400);
  }

  try {
    const [createdLink] = await db
      .insert(careLinks)
      .values({
        elderId,
        caregiverId,
        approved: false,
      })
      .returning();

    if (!createdLink) {
      throw new AppError("Failed to create care link", 500);
    }

    await invalidateCareLinkCache(elderId, caregiverId);

    return {
      elderId: createdLink.elderId,
      caregiverId: createdLink.caregiverId,
      approved: createdLink.approved,
      createdAt: createdLink.createdAt.toISOString(),
    };
  } catch (error) {
    if (isDuplicateError(error)) {
      throw new AppError("A care link already exists between these users", 409);
    }

    throw error;
  }
};

/**
 * Get all care links belonging to the authenticated user.
 */
export const getMyCareLinks = async (
  profileId: string,
): Promise<CareLinkDTO[]> => {
  const key = cacheKey(profileId);

  try {
    const cached = await redis.get(key);

    if (cached) {
      return JSON.parse(cached) as CareLinkDTO[];
    }
  } catch (error) {
    console.error("Care link cache read failed:", error);
  }

  const links = await db
    .select({
      elderId: careLinks.elderId,
      caregiverId: careLinks.caregiverId,
      approved: careLinks.approved,
      createdAt: careLinks.createdAt,
    })
    .from(careLinks)
    .where(
      or(
        eq(careLinks.elderId, profileId),
        eq(careLinks.caregiverId, profileId),
      ),
    );

  const result: CareLinkDTO[] = links.map((link) => ({
    elderId: link.elderId,
    caregiverId: link.caregiverId,
    approved: link.approved,
    createdAt: link.createdAt.toISOString(),
  }));

  try {
    await redis.set(key, JSON.stringify(result), "EX", CACHE_TTL);
  } catch (error) {
    console.error("Care link cache write failed:", error);
  }

  return result;
};

/**
 * Approve a pending care link.
 * Only the caregiver associated with the link can approve it.
 */
export const approveCareLink = async (
  caregiverId: string,
  elderId: string,
): Promise<CareLinkDTO> => {
  const caregiver = await getProfileById(caregiverId);

  if (!caregiver || caregiver.role !== "caregiver") {
    throw new AppError("Only caregivers can approve care links", 403);
  }

  const [updatedLink] = await db
    .update(careLinks)
    .set({ approved: true })
    .where(
      and(
        eq(careLinks.elderId, elderId),
        eq(careLinks.caregiverId, caregiverId),
        eq(careLinks.approved, false),
      ),
    )
    .returning();

  if (!updatedLink) {
    throw new AppError("Pending care link not found or already approved", 404);
  }

  await invalidateCareLinkCache(elderId, caregiverId);

  return {
    elderId: updatedLink.elderId,
    caregiverId: updatedLink.caregiverId,
    approved: updatedLink.approved,
    createdAt: updatedLink.createdAt.toISOString(),
  };
};

/**
 * Remove a care link.
 * Either participant can remove the relationship.
 */
export const removeCareLink = async (
  currentUserId: string,
  otherUserId: string,
): Promise<void> => {
  const [deletedLink] = await db
    .delete(careLinks)
    .where(
      or(
        and(
          eq(careLinks.elderId, currentUserId),
          eq(careLinks.caregiverId, otherUserId),
        ),
        and(
          eq(careLinks.elderId, otherUserId),
          eq(careLinks.caregiverId, currentUserId),
        ),
      ),
    )
    .returning({
      elderId: careLinks.elderId,
      caregiverId: careLinks.caregiverId,
    });

  if (!deletedLink) {
    throw new AppError("Care link not found", 404);
  }

  await invalidateCareLinkCache(deletedLink.elderId, deletedLink.caregiverId);
};
