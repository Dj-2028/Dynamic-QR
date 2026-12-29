import { randomUUID } from "node:crypto";
import { UAParser } from "ua-parser-js";
import { getSupabase, isUsingMemoryStore } from "../config/db.js";
import { scanFromRow, type ScanRecord, type ScanRow } from "../models/Scan.js";
import { getMemoryQRs, getMemoryScans } from "./qr.service.js";

const truncate = (v: string | undefined, max: number) => (v ? v.slice(0, max) : undefined);

export function parseUserAgent(userAgent: string | undefined) {
  if (!userAgent) return { deviceType: "unknown", browser: "Unknown", os: "Unknown" };
  const r = new UAParser(userAgent).getResult();
  // ua-parser leaves device.type undefined for desktops.
  const deviceType = r.device.type ?? (r.os.name ? "desktop" : "unknown");
  return {
    deviceType,
    browser: r.browser.name ?? "Unknown",
    os: r.os.name ?? "Unknown",
  };
}

/**
 * Records a scan. Called fire-and-forget after the redirect response is sent so
 * analytics never delays the scanner.
 */
export async function recordScan(qrId: string, userAgent?: string, referrer?: string) {
  const ua = parseUserAgent(userAgent);
  const now = new Date();
  const truncatedUA = truncate(userAgent, 512);
  const truncatedReferrer = truncate(referrer, 512);

  if (isUsingMemoryStore()) {
    const scan: ScanRecord = {
      id: randomUUID(),
      qrId,
      timestamp: now,
      userAgent: truncatedUA,
      referrer: truncatedReferrer,
      ...ua,
    };
    getMemoryScans().set(scan.id, scan);
    const qr = getMemoryQRs().get(qrId);
    if (qr) {
      qr.scanCount += 1;
      qr.updatedAt = now;
    }
    return;
  }

  const { error } = await getSupabase().rpc("record_qr_scan", {
    p_qr_id: qrId,
    p_timestamp: now.toISOString(),
    p_user_agent: truncatedUA ?? null,
    p_device_type: ua.deviceType,
    p_browser: ua.browser,
    p_os: ua.os,
    p_referrer: truncatedReferrer ?? null,
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function countScans(qrId?: string): Promise<number> {
  if (isUsingMemoryStore()) {
    const scans = Array.from(getMemoryScans().values());
    return qrId ? scans.filter((s) => s.qrId === qrId).length : scans.length;
  }

  let query = getSupabase().from("scans").select("id", { count: "exact", head: true });
  if (qrId) query = query.eq("qr_id", qrId);
  const { count, error } = await query;
  if (error) throw new Error(error.message);
  return count ?? 0;
}

function buildBreakdown(values: (string | undefined)[], limit?: number) {
  const counts = new Map<string, number>();
  for (const raw of values) {
    const key = raw || "Unknown";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const sorted = Array.from(counts.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
  return limit ? sorted.slice(0, limit) : sorted;
}

export async function getQRAnalytics(qrId: string, days: number) {
  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);
  since.setUTCDate(since.getUTCDate() - (days - 1));

  let scans: ScanRecord[];
  if (isUsingMemoryStore()) {
    scans = Array.from(getMemoryScans().values())
      .filter((s) => s.qrId === qrId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  } else {
    const { data, error } = await getSupabase()
      .from("scans")
      .select("*")
      .eq("qr_id", qrId)
      .order("timestamp", { ascending: false });

    if (error) throw new Error(error.message);
    scans = ((data ?? []) as ScanRow[]).map(scanFromRow);
  }

  const sinceMs = since.getTime();
  const dayMap = new Map<string, number>();
  let scansInRange = 0;

  for (const s of scans) {
    if (s.timestamp.getTime() >= sinceMs) {
      scansInRange += 1;
      const dayKey = s.timestamp.toISOString().slice(0, 10);
      dayMap.set(dayKey, (dayMap.get(dayKey) ?? 0) + 1);
    }
  }

  // Fill missing days with zero so charts render a continuous series.
  const scansOverTime: { date: string; scans: number }[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(since);
    d.setUTCDate(since.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    scansOverTime.push({ date: key, scans: dayMap.get(key) ?? 0 });
  }

  return {
    totalScans: scans.length,
    scansInRange,
    days,
    scansOverTime,
    devices: buildBreakdown(scans.map((s) => s.deviceType)),
    browsers: buildBreakdown(scans.map((s) => s.browser), 8),
    os: buildBreakdown(scans.map((s) => s.os), 8),
    recentScans: scans.slice(0, 10).map((s) => ({
      id: s.id,
      timestamp: s.timestamp,
      deviceType: s.deviceType ?? "unknown",
      browser: s.browser ?? "Unknown",
      os: s.os ?? "Unknown",
      referrer: s.referrer ?? null,
    })),
  };
}
