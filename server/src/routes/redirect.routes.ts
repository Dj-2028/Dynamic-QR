import { Router } from "express";
import { handleRedirect } from "../controllers/redirect.controller.js";
import { redirectLimiter } from "../middleware/rateLimit.js";

const router = Router();

router.get("/:code", redirectLimiter, handleRedirect);

export default router;
