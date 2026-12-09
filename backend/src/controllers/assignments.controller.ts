import type { Request, RequestHandler } from "express";

import {
  getAvailableRequests,
  claimRequest,
  directlyAssignVolunteer,
  getMyAssignments,
  approveClaim,
  rejectClaim,
  acceptDirectAssignment,
  declineDirectAssignment,
  completeAssignment,
} from "@services/assignments.service.js";

import { asyncHandler, AppError } from "@utils/general.util.js";

// Ensure the request has an authenticated user.
const getAuthenticatedUser = (req: Request) => {
  if (!req.user) {
    throw new AppError("Authentication required.", 401);
  }

  return req.user;
};

// Safely extract a single route parameter (Express 5).
const getRouteParam = (req: Request, key: string): string => {
  const value = req.params[key];

  if (typeof value !== "string" || !value.trim()) {
    throw new AppError(`Invalid or missing route parameter: ${key}.`, 400);
  }

  return value;
};

// Get available approved requests.
export const getAvailableRequestsController: RequestHandler = asyncHandler(
  async (req, res) => {
    const user = getAuthenticatedUser(req);

    if (user.role !== "volunteer") {
      throw new AppError("Only volunteers can view available requests.", 403);
    }

    const data = await getAvailableRequests(user.publicId);

    res.status(200).json({
      status: "success",
      results: data.length,
      data,
    });
  },
);

// Volunteer claims a request.
export const claimRequestController: RequestHandler = asyncHandler(
  async (req, res) => {
    const user = getAuthenticatedUser(req);

    if (user.role !== "volunteer") {
      throw new AppError("Only volunteers can claim requests.", 403);
    }

    const requestId = getRouteParam(req, "requestId");

    const data = await claimRequest(user.publicId, requestId);

    res.status(201).json({
      status: "success",
      message: "Request claimed. Awaiting caregiver approval.",
      data,
    });
  },
);

// Caregiver directly assigns a volunteer.
export const directlyAssignVolunteerController: RequestHandler = asyncHandler(
  async (req, res) => {
    const user = getAuthenticatedUser(req);

    if (user.role !== "caregiver") {
      throw new AppError("Only caregivers can assign volunteers.", 403);
    }

    const { requestId, volunteerId } = req.body;

    const data = await directlyAssignVolunteer(
      user.publicId,
      requestId,
      volunteerId,
    );

    res.status(201).json({
      status: "success",
      message: "Volunteer assignment created. Awaiting volunteer acceptance.",
      data,
    });
  },
);

// Get assignments belonging to the authenticated user.
export const getMyAssignmentsController: RequestHandler = asyncHandler(
  async (req, res) => {
    const user = getAuthenticatedUser(req);

    if (user.role !== "volunteer" && user.role !== "caregiver") {
      throw new AppError("You cannot view assignments.", 403);
    }

    const data = await getMyAssignments(user.publicId, user.role);

    res.status(200).json({
      status: "success",
      results: data.length,
      data,
    });
  },
);

// Caregiver approves a volunteer claim.
export const approveClaimController: RequestHandler = asyncHandler(
  async (req, res) => {
    const user = getAuthenticatedUser(req);

    if (user.role !== "caregiver") {
      throw new AppError("Only caregivers can approve claims.", 403);
    }

    const requestId = getRouteParam(req, "requestId");
    const volunteerId = getRouteParam(req, "volunteerId");

    const data = await approveClaim(user.publicId, {
      requestId,
      volunteerId,
    });

    res.status(200).json({
      status: "success",
      message: "Volunteer claim approved.",
      data,
    });
  },
);

// Caregiver rejects a volunteer claim.
export const rejectClaimController: RequestHandler = asyncHandler(
  async (req, res) => {
    const user = getAuthenticatedUser(req);

    if (user.role !== "caregiver") {
      throw new AppError("Only caregivers can reject claims.", 403);
    }

    const requestId = getRouteParam(req, "requestId");
    const volunteerId = getRouteParam(req, "volunteerId");

    const data = await rejectClaim(user.publicId, {
      requestId,
      volunteerId,
    });

    res.status(200).json({
      status: "success",
      message: "Volunteer claim rejected.",
      data,
    });
  },
);

// Volunteer accepts a caregiver's direct assignment.
export const acceptDirectAssignmentController: RequestHandler = asyncHandler(
  async (req, res) => {
    const user = getAuthenticatedUser(req);

    if (user.role !== "volunteer") {
      throw new AppError("Only volunteers can accept assignments.", 403);
    }

    const requestId = getRouteParam(req, "requestId");
    const volunteerId = getRouteParam(req, "volunteerId");

    const data = await acceptDirectAssignment(user.publicId, {
      requestId,
      volunteerId,
    });

    res.status(200).json({
      status: "success",
      message: "Assignment accepted.",
      data,
    });
  },
);

// Volunteer declines a caregiver's direct assignment.
export const declineDirectAssignmentController: RequestHandler = asyncHandler(
  async (req, res) => {
    const user = getAuthenticatedUser(req);

    if (user.role !== "volunteer") {
      throw new AppError("Only volunteers can decline assignments.", 403);
    }

    const requestId = getRouteParam(req, "requestId");
    const volunteerId = getRouteParam(req, "volunteerId");

    const data = await declineDirectAssignment(user.publicId, {
      requestId,
      volunteerId,
    });

    res.status(200).json({
      status: "success",
      message: "Assignment declined.",
      data,
    });
  },
);

// Volunteer completes an approved assignment.
export const completeAssignmentController: RequestHandler = asyncHandler(
  async (req, res) => {
    const user = getAuthenticatedUser(req);

    if (user.role !== "volunteer") {
      throw new AppError("Only volunteers can complete assignments.", 403);
    }

    const requestId = getRouteParam(req, "requestId");
    const volunteerId = getRouteParam(req, "volunteerId");

    const data = await completeAssignment(user.publicId, {
      requestId,
      volunteerId,
    });

    res.status(200).json({
      status: "success",
      message: "Assignment marked as completed.",
      data,
    });
  },
);
