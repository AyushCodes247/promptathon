import type { Request, Response, RequestHandler } from "express";

import { asyncHandler, AppError } from "@utils/general.util.js";

import {
  createCareLink,
  getMyCareLinks,
  approveCareLink,
  removeCareLink,
} from "@services/careLink.service.js";

export const createCareLinkController: RequestHandler = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user || req.user.role !== "elderly") {
      throw new AppError("Only elderly users can create care links", 403);
    }

    const { caregiverId } = req.body as { caregiverId: string };

    const careLink = await createCareLink(req.user.publicId, caregiverId);

    res.status(201).json({
      status: "success",
      message: "Care link request created successfully",
      data: careLink,
    });
  },
);

export const getMyCareLinksController: RequestHandler = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    if (req.user.role !== "elderly" && req.user.role !== "caregiver") {
      throw new AppError("You are not authorized to view care links", 403);
    }

    const careLinks = await getMyCareLinks(req.user.publicId);

    res.status(200).json({
      status: "success",
      results: careLinks.length,
      data: careLinks,
    });
  },
);

export const approveCareLinkController: RequestHandler = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user || req.user.role !== "caregiver") {
      throw new AppError("Only caregivers can approve care links", 403);
    }

    const { elderId } = req.params;

    if (!elderId) {
      throw new AppError("Elder ID is required", 400);
    }

    const careLink = await approveCareLink(
      req.user.publicId,
      elderId.toString(),
    );

    res.status(200).json({
      status: "success",
      message: "Care link approved successfully",
      data: careLink,
    });
  },
);

export const removeCareLinkController: RequestHandler = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    const { otherUserId } = req.params;

    if (!otherUserId) {
      throw new AppError("User ID is required", 400);
    }

    await removeCareLink(req.user.publicId, otherUserId.toString());

    res.status(204).send();
  },
);
