import { and, eq, inArray, notExists } from "drizzle-orm";

import db from "@/index.js";
import { assignments } from "@schemas/assignments.schema";
import { careLinks } from "@schemas/care-links.schema";
import { profiles } from "@schemas/profiles.schema";
import { requests } from "@schemas/requests.schema";
import { AppError } from "@utils/general.util.js";

const ACTIVE_STATUSES = [
  "pending_caregiver_approval",
  "pending_volunteer_acceptance",
  "approved",
] as const;

type AssignmentId = {
  requestId: string;
  volunteerId: string;
};

const getProfile = async (profileId: string) => {
  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, profileId))
    .limit(1);

  if (!profile) throw new AppError("Profile not found.", 404);
  return profile;
};

const getRequest = async (requestId: string) => {
  const [request] = await db
    .select()
    .from(requests)
    .where(eq(requests.id, requestId))
    .limit(1);

  if (!request) throw new AppError("Request not found.", 404);
  return request;
};

const assertVerifiedVolunteer = async (volunteerId: string) => {
  const volunteer = await getProfile(volunteerId);

  if (volunteer.role !== "volunteer" || !volunteer.verified) {
    throw new AppError("A verified volunteer account is required.", 403);
  }

  return volunteer;
};

const assertCaregiverAccess = async (caregiverId: string, elderId: string) => {
  const [link] = await db
    .select({ elderId: careLinks.elderId })
    .from(careLinks)
    .where(
      and(
        eq(careLinks.elderId, elderId),
        eq(careLinks.caregiverId, caregiverId),
        eq(careLinks.approved, true),
      ),
    )
    .limit(1);

  if (!link) {
    throw new AppError(
      "You do not have an approved care link for this request.",
      403,
    );
  }
};

const assertNoActiveAssignment = async (
  requestId: string,
  executor: typeof db = db,
) => {
  const [active] = await executor
    .select({ requestId: assignments.requestId })
    .from(assignments)
    .where(
      and(
        eq(assignments.requestId, requestId),
        inArray(assignments.status, [...ACTIVE_STATUSES]),
      ),
    )
    .limit(1);

  if (active) {
    throw new AppError("This request already has an active assignment.", 409);
  }
};

const getAssignment = async ({ requestId, volunteerId }: AssignmentId) => {
  const [assignment] = await db
    .select()
    .from(assignments)
    .where(
      and(
        eq(assignments.requestId, requestId),
        eq(assignments.volunteerId, volunteerId),
      ),
    )
    .limit(1);

  if (!assignment) throw new AppError("Assignment not found.", 404);
  return assignment;
};

// Verified volunteers browse approved requests without private addresses.
export const getAvailableRequests = async (volunteerId: string) => {
  await assertVerifiedVolunteer(volunteerId);

  return db
    .select({
      id: requests.id,
      elderId: requests.elderId,
      taskType: requests.taskType,
      area: requests.area,
      createdAt: requests.createdAt,
    })
    .from(requests)
    .where(
      and(
        eq(requests.status, "approved"),
        notExists(
          db
            .select({ requestId: assignments.requestId })
            .from(assignments)
            .where(
              and(
                eq(assignments.requestId, requests.id),
                inArray(assignments.status, [...ACTIVE_STATUSES]),
              ),
            ),
        ),
      ),
    )
    .orderBy(requests.createdAt);
};

// Volunteer-initiated workflow.
export const claimRequest = async (volunteerId: string, requestId: string) => {
  await assertVerifiedVolunteer(volunteerId);

  return db.transaction(async (tx) => {
    const request = await getRequest(requestId);

    if (request.status !== "approved") {
      throw new AppError("Only approved requests can be claimed.", 409);
    }

    await assertNoActiveAssignment(requestId, tx);

    const [assignment] = await tx
      .insert(assignments)
      .values({
        requestId,
        volunteerId,
        assignmentType: "volunteer_claim",
        status: "pending_caregiver_approval",
        assignedBy: null,
        approvedBy: null,
      })
      .returning();

    return assignment;
  });
};

// Caregiver-initiated workflow.
export const directlyAssignVolunteer = async (
  caregiverId: string,
  requestId: string,
  volunteerId: string,
) => {
  const caregiver = await getProfile(caregiverId);

  if (caregiver.role !== "caregiver") {
    throw new AppError("Only caregivers can directly assign volunteers.", 403);
  }

  await assertVerifiedVolunteer(volunteerId);

  return db.transaction(async (tx) => {
    const [request] = await tx
      .select()
      .from(requests)
      .where(eq(requests.id, requestId))
      .limit(1);

    if (!request) throw new AppError("Request not found.", 404);

    if (request.status !== "approved") {
      throw new AppError("Only approved requests can be assigned.", 409);
    }

    const [link] = await tx
      .select({ elderId: careLinks.elderId })
      .from(careLinks)
      .where(
        and(
          eq(careLinks.elderId, request.elderId),
          eq(careLinks.caregiverId, caregiverId),
          eq(careLinks.approved, true),
        ),
      )
      .limit(1);

    if (!link) {
      throw new AppError("You cannot assign volunteers to this request.", 403);
    }

    await assertNoActiveAssignment(requestId, tx);

    const [assignment] = await tx
      .insert(assignments)
      .values({
        requestId,
        volunteerId,
        assignmentType: "caregiver_direct",
        status: "pending_volunteer_acceptance",
        assignedBy: caregiverId,
        approvedBy: null,
      })
      .returning();

    return assignment;
  });
};

// Caregiver approves a volunteer's claim.
export const approveClaim = async (caregiverId: string, ids: AssignmentId) => {
  const assignment = await getAssignment(ids);

  if (assignment.assignmentType !== "volunteer_claim") {
    throw new AppError("Only volunteer claims can be approved here.", 409);
  }

  if (assignment.status !== "pending_caregiver_approval") {
    throw new AppError("This claim is no longer awaiting approval.", 409);
  }

  const request = await getRequest(ids.requestId);
  await assertCaregiverAccess(caregiverId, request.elderId);

  const [updated] = await db
    .update(assignments)
    .set({
      status: "approved",
      approvedBy: caregiverId,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(assignments.requestId, ids.requestId),
        eq(assignments.volunteerId, ids.volunteerId),
        eq(assignments.status, "pending_caregiver_approval"),
      ),
    )
    .returning();

  if (!updated) throw new AppError("Assignment state changed. Try again.", 409);
  return updated;
};

// Caregiver rejects a volunteer's claim.
export const rejectClaim = async (caregiverId: string, ids: AssignmentId) => {
  const assignment = await getAssignment(ids);

  if (
    assignment.assignmentType !== "volunteer_claim" ||
    assignment.status !== "pending_caregiver_approval"
  ) {
    throw new AppError("This claim cannot be rejected.", 409);
  }

  const request = await getRequest(ids.requestId);
  await assertCaregiverAccess(caregiverId, request.elderId);

  const [updated] = await db
    .update(assignments)
    .set({ status: "rejected", updatedAt: new Date() })
    .where(
      and(
        eq(assignments.requestId, ids.requestId),
        eq(assignments.volunteerId, ids.volunteerId),
        eq(assignments.status, "pending_caregiver_approval"),
      ),
    )
    .returning();

  if (!updated) throw new AppError("Assignment state changed. Try again.", 409);
  return updated;
};

// Assigned volunteer accepts a caregiver's direct assignment.
export const acceptDirectAssignment = async (
  volunteerId: string,
  ids: AssignmentId,
) => {
  if (volunteerId !== ids.volunteerId) {
    throw new AppError(
      "You cannot accept another volunteer's assignment.",
      403,
    );
  }

  await assertVerifiedVolunteer(volunteerId);

  const [updated] = await db
    .update(assignments)
    .set({ status: "approved", updatedAt: new Date() })
    .where(
      and(
        eq(assignments.requestId, ids.requestId),
        eq(assignments.volunteerId, ids.volunteerId),
        eq(assignments.assignmentType, "caregiver_direct"),
        eq(assignments.status, "pending_volunteer_acceptance"),
      ),
    )
    .returning();

  if (!updated) {
    throw new AppError(
      "Assignment not found or no longer awaiting acceptance.",
      409,
    );
  }

  return updated;
};

// Assigned volunteer declines a caregiver's direct assignment.
export const declineDirectAssignment = async (
  volunteerId: string,
  ids: AssignmentId,
) => {
  if (volunteerId !== ids.volunteerId) {
    throw new AppError(
      "You cannot decline another volunteer's assignment.",
      403,
    );
  }

  const [updated] = await db
    .update(assignments)
    .set({ status: "rejected", updatedAt: new Date() })
    .where(
      and(
        eq(assignments.requestId, ids.requestId),
        eq(assignments.volunteerId, ids.volunteerId),
        eq(assignments.assignmentType, "caregiver_direct"),
        eq(assignments.status, "pending_volunteer_acceptance"),
      ),
    )
    .returning();

  if (!updated) {
    throw new AppError(
      "Assignment not found or no longer awaiting acceptance.",
      409,
    );
  }

  return updated;
};

// Only the assigned volunteer can mark an approved assignment complete.
export const completeAssignment = async (
  volunteerId: string,
  ids: AssignmentId,
) => {
  if (volunteerId !== ids.volunteerId) {
    throw new AppError(
      "You cannot complete another volunteer's assignment.",
      403,
    );
  }

  const [updated] = await db
    .update(assignments)
    .set({ status: "completed", updatedAt: new Date() })
    .where(
      and(
        eq(assignments.requestId, ids.requestId),
        eq(assignments.volunteerId, ids.volunteerId),
        eq(assignments.status, "approved"),
      ),
    )
    .returning();

  if (!updated) {
    throw new AppError("Only approved assignments can be completed.", 409);
  }

  return updated;
};

// Return assignments belonging to the authenticated volunteer or caregiver.
export const getMyAssignments = async (
  profileId: string,
  role: "volunteer" | "caregiver",
) => {
  if (role === "volunteer") {
    return db
      .select({
        assignment: assignments,
        request: {
          id: requests.id,
          elderId: requests.elderId,
          taskType: requests.taskType,
          area: requests.area,
          status: requests.status,
        },
      })
      .from(assignments)
      .innerJoin(requests, eq(assignments.requestId, requests.id))
      .where(eq(assignments.volunteerId, profileId))
      .orderBy(assignments.createdAt);
  }

  if (role === "caregiver") {
    const links = await db
      .select({ elderId: careLinks.elderId })
      .from(careLinks)
      .where(
        and(eq(careLinks.caregiverId, profileId), eq(careLinks.approved, true)),
      );

    if (links.length === 0) return [];

    return db
      .select({
        assignment: assignments,
        request: {
          id: requests.id,
          elderId: requests.elderId,
          taskType: requests.taskType,
          area: requests.area,
          status: requests.status,
        },
      })
      .from(assignments)
      .innerJoin(requests, eq(assignments.requestId, requests.id))
      .where(
        inArray(
          requests.elderId,
          links.map((link) => link.elderId),
        ),
      )
      .orderBy(assignments.createdAt);
  }

  throw new AppError("You are not allowed to view assignments.", 403);
};
