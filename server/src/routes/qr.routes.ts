import { Router } from "express";
import * as qr from "../controllers/qr.controller.js";
import { getAnalytics } from "../controllers/analytics.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { createLimiter } from "../middleware/rateLimit.js";

const router = Router();

router.use(requireAuth);

router.post("/", createLimiter, qr.createQR);
router.get("/", qr.listQRs);
router.get("/stats", qr.getStats);
router.get("/:id", qr.getQR);
router.patch("/:id", qr.updateQR);
router.delete("/:id", qr.deleteQR);
router.post("/:id/enable", qr.enableQR);
router.post("/:id/disable", qr.disableQR);
router.get("/:id/analytics", getAnalytics);

export default router;
