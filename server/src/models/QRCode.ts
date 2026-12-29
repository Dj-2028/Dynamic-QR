import { env } from "../config/env.js";

export const QR_TYPES = ["static", "dynamic"] as const;
export const QR_STATUSES = ["active", "disabled"] as const;

export type QRType = (typeof QR_TYPES)[number];
export type QRStatus = (typeof QR_STATUSES)[number];

export interface QRCodeRecord {
  id: string;
  userId: string;
  name: string;
  code: string | null;
  type: QRType;
  destinationUrl: string;
  description: string;
  status: QRStatus;
  scanCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface QRCodeRow {
  id: string;
  user_id: string;
  name: string;
  code: string | null;
  type: QRType;
  destination_url: string;
  description: string | null;
  status: QRStatus;
  scan_count: number;
  created_at: string;
  updated_at: string;
}

export function qrFromRow(row: QRCodeRow): QRCodeRecord {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    code: row.code ?? null,
    type: row.type,
    destinationUrl: row.destination_url,
    description: row.description ?? "",
    status: row.status,
    scanCount: row.scan_count,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

export function buildRedirectUrl(code: string): string {
  return `${env.QR_BASE_URL}/${code}`;
}

/** Shape returned to the client. `qrContent` is the exact string encoded in the QR image. */
export function toPublicQR(qr: QRCodeRecord) {
  const redirectUrl = qr.type === "dynamic" && qr.code ? buildRedirectUrl(qr.code) : null;
  return {
    id: qr.id,
    name: qr.name,
    type: qr.type,
    code: qr.code ?? null,
    destinationUrl: qr.destinationUrl,
    redirectUrl,
    qrContent: redirectUrl ?? qr.destinationUrl,
    description: qr.description ?? "",
    status: qr.status,
    scanCount: qr.scanCount,
    createdAt: qr.createdAt,
    updatedAt: qr.updatedAt,
  };
}
