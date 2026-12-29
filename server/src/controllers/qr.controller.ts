import type { Request, Response } from "express";
import { toPublicQR } from "../models/QRCode.js";
import * as qrService from "../services/qr.service.js";
import { sendSuccess } from "../utils/response.js";
import { createQRSchema, listQRQuerySchema, resourceIdSchema, updateQRSchema } from "../validators/schemas.js";
import { AppError } from "../utils/AppError.js";

function parseId(req: Request): string {
  const result = resourceIdSchema.safeParse(req.params.id);
  if (!result.success) throw AppError.notFound("This QR code could not be found.");
  return result.data;
}

export async function createQR(req: Request, res: Response) {
  const input = createQRSchema.parse(req.body);
  const qr = await qrService.createQR(req.user!.id, input);
  return sendSuccess(res, toPublicQR(qr), "QR created successfully", 201);
}

export async function listQRs(req: Request, res: Response) {
  const query = listQRQuerySchema.parse(req.query);
  const result = await qrService.listQRs(req.user!.id, query);
  return sendSuccess(res, { ...result, items: result.items.map(toPublicQR) });
}

export async function getStats(req: Request, res: Response) {
  const stats = await qrService.getUserStats(req.user!.id);
  return sendSuccess(res, stats);
}

export async function getQR(req: Request, res: Response) {
  const qr = await qrService.getOwnedQR(req.user!.id, parseId(req));
  return sendSuccess(res, toPublicQR(qr));
}

export async function updateQR(req: Request, res: Response) {
  const input = updateQRSchema.parse(req.body);
  const qr = await qrService.updateQR(req.user!.id, parseId(req), input);
  const message = input.destinationUrl ? "Destination updated successfully." : "QR updated successfully.";
  return sendSuccess(res, toPublicQR(qr), message);
}

export async function deleteQR(req: Request, res: Response) {
  await qrService.deleteQR(req.user!.id, parseId(req));
  return sendSuccess(res, null, "QR deleted successfully.");
}

export async function enableQR(req: Request, res: Response) {
  const qr = await qrService.setQRStatus(req.user!.id, parseId(req), "active");
  return sendSuccess(res, toPublicQR(qr), "QR enabled.");
}

export async function disableQR(req: Request, res: Response) {
  const qr = await qrService.setQRStatus(req.user!.id, parseId(req), "disabled");
  return sendSuccess(res, toPublicQR(qr), "QR disabled.");
}

export { parseId };
