export type QRType = "static" | "dynamic";
export type QRStatus = "active" | "disabled";

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface QRCode {
  id: string;
  name: string;
  type: QRType;
  code: string | null;
  destinationUrl: string;
  /** Platform redirect URL for dynamic QRs, null for static. */
  redirectUrl: string | null;
  /** The exact string encoded into the QR image. */
  qrContent: string;
  description: string;
  status: QRStatus;
  scanCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface QRList {
  items: QRCode[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface RecentScan {
  id: string;
  qrId: string | null;
  qrName: string;
  timestamp: string;
  deviceType: string;
  browser: string;
  os: string;
}

export interface DashboardStats {
  total: number;
  dynamic: number;
  static: number;
  active: number;
  totalScans: number;
  recentScans: RecentScan[];
}

export interface BreakdownItem {
  name: string;
  value: number;
}

export interface QRAnalytics {
  totalScans: number;
  scansInRange: number;
  days: number;
  scansOverTime: { date: string; scans: number }[];
  devices: BreakdownItem[];
  browsers: BreakdownItem[];
  os: BreakdownItem[];
  recentScans: {
    id: string;
    timestamp: string;
    deviceType: string;
    browser: string;
    os: string;
    referrer: string | null;
  }[];
}

export interface CreateQRInput {
  name: string;
  type: QRType;
  destinationUrl: string;
  description?: string;
}

export interface UpdateQRInput {
  name?: string;
  destinationUrl?: string;
  description?: string;
}
