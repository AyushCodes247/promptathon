import { Router } from "express";

import {
  registerController,
  loginController,
  refreshController,
  meController,
  logoutController,
} from "@controllers/auth.controller.js";

import auth from "@middlewares/auth.middleware.js";
import validate from "@middlewares/validate.middleware.js";

import {
  registerSchema,
  loginSchema,
  refreshSchema,
} from "@validators/auth.validator.js";

const router : Router = Router();

router.post("/register", validate(registerSchema), registerController);

router.post("/login", validate(loginSchema), loginController);

router.post("/refresh", validate(refreshSchema), refreshController);

router.get("/me", auth, meController);

router.post("/logout", auth, logoutController);

export { router };
