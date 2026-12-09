import { Router } from "express";

import auth from "@middlewares/auth.middleware.js";
import validate from "@middlewares/validate.middleware.js";

import {
  createCareLinkSchema,
  careLinkParamsSchema,
  removeCareLinkParamsSchema,
} from "@validators/care-link.validator.js";

import {
  createCareLinkController,
  getMyCareLinksController,
  approveCareLinkController,
  removeCareLinkController,
} from "@controllers/careLink.controller.js";

const router: Router = Router();

router.use(auth);

router
  .route("/")
  .post(validate(createCareLinkSchema), createCareLinkController)
  .get(getMyCareLinksController);

router.patch(
  "/:elderId/approve",
  validate(careLinkParamsSchema),
  approveCareLinkController,
);

router.delete(
  "/:otherUserId",
  validate(removeCareLinkParamsSchema),
  removeCareLinkController,
);

export { router };
