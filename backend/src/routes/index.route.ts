import { Router } from "express";

import { router as auth } from "./auth/index.route.js";
import { router as careLinks } from "./careLink/index.route.js";
import { router as requests } from "./request/index.route.js";
import { router as assignments } from "./assignment/index.route.js"

const router: Router = Router();

router.use("/auth", auth);
router.use("/care-links", careLinks);
router.use("/requests", requests);
router.use("/assignments", assignments);

export default router;
