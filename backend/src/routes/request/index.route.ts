import { Router } from "express";

import auth from "@middlewares/auth.middleware.js";
import validate from "@middlewares/validate.middleware.js";

import {
  createRequestSchema,
  requestParamsSchema,
} from "@validators/request.validator.js";

import {
  createRequestController,
  getMyRequestsController,
  cancelRequestController,
  approveRequestController,
} from "@controllers/request.controller.js";

const router: Router = Router();

router.use(auth);

router
  .route("/")
  .post(validate(createRequestSchema), createRequestController)
  .get(getMyRequestsController);

router.patch(
  "/:requestId/cancel",
  validate(requestParamsSchema),
  cancelRequestController,
);

router.patch(
  "/:requestId/approve",
  validate(requestParamsSchema),
  approveRequestController,
);

export { router };
