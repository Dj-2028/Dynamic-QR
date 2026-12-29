import type { Request, Response } from "express";
import { getOwnedQR } from "../services/qr.service.js";
import { getQRAnalytics } from "../services/analytics.service.js";
import { sendSuccess } from "../utils/response.js";
import { analyticsQuerySchema } from "../validators/schemas.js";
import { parseId } from "./qr.controller.js";

export async function getAnalytics(req: Request, res: Response) {
  const { days } = analyticsQuerySchema.parse(req.query);
  const qr = await getOwnedQR(req.user!.id, parseId(req));
  const analytics = await getQRAnalytics(qr.id, days);
  return sendSuccess(res, analytics);
}
