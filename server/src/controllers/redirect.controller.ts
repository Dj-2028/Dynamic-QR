import type { Request, Response } from "express";
import { waitUntil } from "@vercel/functions";
import { getDynamicQRByCode } from "../services/qr.service.js";
import { recordScan } from "../services/analytics.service.js";
import { redirectCodeSchema } from "../validators/schemas.js";
import { renderStatusPage } from "../utils/statusPage.js";

export async function handleRedirect(req: Request, res: Response) {
  const parsed = redirectCodeSchema.safeParse(req.params.code);
  if (!parsed.success) {
    return renderStatusPage(res, 404, "QR code not found", "This QR code could not be found.");
  }

  const qr = await getDynamicQRByCode(parsed.data);

  if (!qr) {
    return renderStatusPage(res, 404, "QR code not found", "This QR code could not be found.");
  }
  if (qr.status !== "active") {
    return renderStatusPage(
      res,
      410,
      "QR code inactive",
      "This QR code is currently inactive. Please contact the owner of this QR code."
    );
  }

  // Never cache: the destination can change at any time.
  res.set("Cache-Control", "no-store");
  res.redirect(302, qr.destinationUrl);

  // Keep the serverless invocation alive until analytics recording finishes.
  waitUntil(
    recordScan(qr.id, req.get("user-agent"), req.get("referer")).catch((err) => {
      console.error("Failed to record scan", err);
    })
  );
}
