import { Router } from "express";

import auth from "@middlewares/auth.middleware.js";
import validate from "@middlewares/validate.middleware.js";

import {
  claimRequestValidator,
  directAssignmentValidator,
  assignmentActionValidator,
} from "@validators/assignments.validator.js";

import {
  getAvailableRequestsController,
  claimRequestController,
  directlyAssignVolunteerController,
  getMyAssignmentsController,
  approveClaimController,
  rejectClaimController,
  acceptDirectAssignmentController,
  declineDirectAssignmentController,
  completeAssignmentController,
} from "@controllers/assignments.controller.js";

const router : Router = Router();

router.use(auth);

router.get("/available", getAvailableRequestsController);
router.get("/my", getMyAssignmentsController);

router.post(
  "/claim/:requestId",
  validate(claimRequestValidator),
  claimRequestController,
);

router.post(
  "/direct",
  validate(directAssignmentValidator),
  directlyAssignVolunteerController,
);

router.patch(
  "/:requestId/:volunteerId/approve",
  validate(assignmentActionValidator),
  approveClaimController,
);

router.patch(
  "/:requestId/:volunteerId/reject",
  validate(assignmentActionValidator),
  rejectClaimController,
);

router.patch(
  "/:requestId/:volunteerId/accept",
  validate(assignmentActionValidator),
  acceptDirectAssignmentController,
);

router.patch(
  "/:requestId/:volunteerId/decline",
  validate(assignmentActionValidator),
  declineDirectAssignmentController,
);

router.patch(
  "/:requestId/:volunteerId/complete",
  validate(assignmentActionValidator),
  completeAssignmentController,
);

export { router };
