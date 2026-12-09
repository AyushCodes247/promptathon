import type { Request, Response, RequestHandler } from "express";

import { AppError, asyncHandler } from "@utils/general.util.js";

import {
  createRequest,
  getMyRequests,
  cancelRequest,
  approveRequest,
} from "@services/request.service.js";

import type { CreateRequestInput } from "@validators/request.validator.js";

export const createRequestController: RequestHandler = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user || req.user.role !== "elderly") {
      throw new AppError(
        "Only elderly users can create assistance requests",
        403,
      );
    }

    const input = req.body as CreateRequestInput;

    const assistanceRequest = await createRequest(req.user.publicId, input);

    res.status(201).json({
      status: "success",
      message: "Assistance request created successfully",
      data: assistanceRequest,
    });
  },
);

export const getMyRequestsController: RequestHandler = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    if (req.user.role !== "elderly" && req.user.role !== "caregiver") {
      throw new AppError(
        "You are not authorized to view assistance requests",
        403,
      );
    }

    const result = await getMyRequests(req.user.publicId, req.user.role);

    res.status(200).json({
      status: "success",
      results: result.length,
      data: result,
    });
  },
);

export const cancelRequestController: RequestHandler = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user || req.user.role !== "elderly") {
      throw new AppError(
        "Only elderly users can cancel assistance requests",
        403,
      );
    }

    const { requestId } = req.params;

    if (!requestId) {
      throw new AppError("Request ID is required", 400);
    }

    const result = await cancelRequest(req.user.publicId, requestId.toString());

    res.status(200).json({
      status: "success",
      message: "Assistance request cancelled successfully",
      data: result,
    });
  },
);

export const approveRequestController: RequestHandler = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user || req.user.role !== "caregiver") {
      throw new AppError(
        "Only caregivers can approve assistance requests",
        403,
      );
    }

    const { requestId } = req.params;

    if (!requestId) {
      throw new AppError("Request ID is required", 400);
    }

    const result = await approveRequest(
      req.user.publicId,
      requestId.toString(),
    );

    res.status(200).json({
      status: "success",
      message: "Assistance request approved successfully",
      data: result,
    });
  },
);
