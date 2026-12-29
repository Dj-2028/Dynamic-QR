export interface ScanRecord {
  id: string;
  qrId: string;
  timestamp: Date;
  userAgent?: string;
  deviceType?: string;
  browser?: string;
  os?: string;
  country?: string;
  city?: string;
  referrer?: string;
}

export interface ScanRow {
  id: string;
  qr_id: string;
  timestamp: string;
  user_agent: string | null;
  device_type: string | null;
  browser: string | null;
  os: string | null;
  country: string | null;
  city: string | null;
  referrer: string | null;
}

export function scanFromRow(row: ScanRow): ScanRecord {
  return {
    id: row.id,
    qrId: row.qr_id,
    timestamp: new Date(row.timestamp),
    userAgent: row.user_agent ?? undefined,
    deviceType: row.device_type ?? undefined,
    browser: row.browser ?? undefined,
    os: row.os ?? undefined,
    country: row.country ?? undefined,
    city: row.city ?? undefined,
    referrer: row.referrer ?? undefined,
  };
}
