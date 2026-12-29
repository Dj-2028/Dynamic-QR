import { randomUUID } from "node:crypto";
import { customAlphabet } from "nanoid";
import { getSupabase, isUsingMemoryStore } from "../config/db.js";
import { qrFromRow, type QRCodeRecord, type QRCodeRow, type QRStatus } from "../models/QRCode.js";
import { scanFromRow, type ScanRecord, type ScanRow } from "../models/Scan.js";
import { AppError } from "../utils/AppError.js";

const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const CODE_LENGTH = 8; // 62^8 ≈ 2.18e14 possibilities
const generateCode = customAlphabet(ALPHABET, CODE_LENGTH);
const MAX_CODE_ATTEMPTS = 5;

// In-memory store used in dev/test when SUPABASE_URL is not configured.
const memoryQRs = new Map<string, QRCodeRecord>();
const memoryScans = new Map<string, ScanRecord>();

export function clearMemoryQRData() {
  memoryQRs.clear();
  memoryScans.clear();
}

export function getMemoryQRs() {
  return memoryQRs;
}

export function getMemoryScans() {
  return memoryScans;
}

function isDuplicateCodeError(err: unknown): boolean {
  const e = err as { code?: string; message?: string; details?: string };
  if (e?.code !== "23505") return false;
  const text = `${e.message ?? ""} ${e.details ?? ""}`.toLowerCase();
  return text.includes("code");
}

function escapePostgrestLike(input: string): string {
  return input.replace(/[%_\\]/g, "\\$&").replace(/,/g, "");
}

export interface CreateQRInput {
  name: string;
  type: "static" | "dynamic";
  destinationUrl: string;
  description?: string;
}

async function insertQR(userId: string, input: CreateQRInput, code: string | null): Promise<QRCodeRecord> {
  if (isUsingMemoryStore()) {
    if (code !== null) {
      for (const existing of memoryQRs.values()) {
        if (existing.code === code) {
          const dup = new Error("duplicate key value violates unique constraint qr_codes_code_key") as Error & {
            code?: string;
          };
          dup.code = "23505";
          throw dup;
        }
      }
    }
    const now = new Date();
    const record: QRCodeRecord = {
      id: randomUUID(),
      userId,
      name: input.name,
      code,
      type: input.type,
      destinationUrl: input.destinationUrl,
      description: input.description ?? "",
      status: "active",
      scanCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    memoryQRs.set(record.id, record);
    return record;
  }

  const { data, error } = await getSupabase()
    .from("qr_codes")
    .insert({
      user_id: userId,
      name: input.name,
      type: input.type,
      destination_url: input.destinationUrl,
      description: input.description ?? "",
      code,
      status: "active",
      scan_count: 0,
    })
    .select("*")
    .single<QRCodeRow>();

  if (error) throw error;
  return qrFromRow(data);
}

export async function createQR(userId: string, input: CreateQRInput): Promise<QRCodeRecord> {
  if (input.type === "static") {
    return insertQR(userId, input, null);
  }

  // Retry on the (astronomically unlikely) unique-index collision.
  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
    try {
      return await insertQR(userId, input, generateCode());
    } catch (err) {
      if (!isDuplicateCodeError(err)) throw err;
    }
  }
  throw new Error("Failed to generate a unique QR code");
}

/** Ownership-scoped lookup: a QR belonging to another user is indistinguishable from a missing one. */
export async function getOwnedQR(userId: string, qrId: string): Promise<QRCodeRecord> {
  if (isUsingMemoryStore()) {
    const qr = memoryQRs.get(qrId);
    if (!qr || qr.userId !== userId) throw AppError.notFound("This QR code could not be found.");
    return qr;
  }

  const { data, error } = await getSupabase()
    .from("qr_codes")
    .select("*")
    .eq("id", qrId)
    .eq("user_id", userId)
    .maybeSingle<QRCodeRow>();

  if (error) throw new Error(error.message);
  if (!data) throw AppError.notFound("This QR code could not be found.");
  return qrFromRow(data);
}

export async function getDynamicQRByCode(
  code: string
): Promise<Pick<QRCodeRecord, "id" | "destinationUrl" | "status"> | null> {
  if (isUsingMemoryStore()) {
    for (const qr of memoryQRs.values()) {
      if (qr.code === code && qr.type === "dynamic") {
        return { id: qr.id, destinationUrl: qr.destinationUrl, status: qr.status };
      }
    }
    return null;
  }

  const { data, error } = await getSupabase()
    .from("qr_codes")
    .select("id, destination_url, status")
    .eq("code", code)
    .eq("type", "dynamic")
    .maybeSingle<Pick<QRCodeRow, "id" | "destination_url" | "status">>();

  if (error) throw new Error(error.message);
  if (!data) return null;
  return { id: data.id, destinationUrl: data.destination_url, status: data.status };
}

export interface ListQRInput {
  search?: string;
  type?: "static" | "dynamic";
  status?: "active" | "disabled";
  page: number;
  limit: number;
}

export async function listQRs(userId: string, q: ListQRInput) {
  if (isUsingMemoryStore()) {
    let list = Array.from(memoryQRs.values()).filter((qr) => qr.userId === userId);
    if (q.type) list = list.filter((qr) => qr.type === q.type);
    if (q.status) list = list.filter((qr) => qr.status === q.status);
    if (q.search) {
      const needle = q.search.toLowerCase();
      list = list.filter(
        (qr) =>
          qr.name.toLowerCase().includes(needle) ||
          qr.destinationUrl.toLowerCase().includes(needle) ||
          qr.description.toLowerCase().includes(needle)
      );
    }
    list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    const total = list.length;
    const start = (q.page - 1) * q.limit;
    const items = list.slice(start, start + q.limit);
    return { items, total, page: q.page, limit: q.limit, totalPages: Math.max(1, Math.ceil(total / q.limit)) };
  }

  let query = getSupabase().from("qr_codes").select("*", { count: "exact" }).eq("user_id", userId);
  if (q.type) query = query.eq("type", q.type);
  if (q.status) query = query.eq("status", q.status);
  if (q.search) {
    const pattern = `%${escapePostgrestLike(q.search)}%`;
    query = query.or(`name.ilike.${pattern},destination_url.ilike.${pattern},description.ilike.${pattern}`);
  }

  const from = (q.page - 1) * q.limit;
  const to = from + q.limit - 1;
  const { data, error, count } = await query.order("created_at", { ascending: false }).range(from, to);

  if (error) throw new Error(error.message);
  const total = count ?? 0;
  const items = ((data ?? []) as QRCodeRow[]).map(qrFromRow);

  return { items, total, page: q.page, limit: q.limit, totalPages: Math.max(1, Math.ceil(total / q.limit)) };
}

export interface UpdateQRInput {
  name?: string;
  destinationUrl?: string;
  description?: string;
}

export async function updateQR(userId: string, qrId: string, input: UpdateQRInput): Promise<QRCodeRecord> {
  const qr = await getOwnedQR(userId, qrId);

  if (input.destinationUrl !== undefined && qr.type !== "dynamic") {
    throw AppError.badRequest(
      "The destination of a Static QR is stored inside the QR image and cannot be changed."
    );
  }

  if (isUsingMemoryStore()) {
    if (input.name !== undefined) qr.name = input.name;
    if (input.description !== undefined) qr.description = input.description;
    if (input.destinationUrl !== undefined) qr.destinationUrl = input.destinationUrl;
    qr.updatedAt = new Date();
    memoryQRs.set(qr.id, qr);
    return qr;
  }

  const patch: Partial<Pick<QRCodeRow, "name" | "description" | "destination_url">> = {};
  if (input.name !== undefined) patch.name = input.name;
  if (input.description !== undefined) patch.description = input.description;
  if (input.destinationUrl !== undefined) patch.destination_url = input.destinationUrl;

  const { data, error } = await getSupabase()
    .from("qr_codes")
    .update(patch)
    .eq("id", qrId)
    .eq("user_id", userId)
    .select("*")
    .single<QRCodeRow>();

  if (error) throw new Error(error.message);
  return qrFromRow(data);
}

export async function setQRStatus(userId: string, qrId: string, status: QRStatus): Promise<QRCodeRecord> {
  const qr = await getOwnedQR(userId, qrId);
  if (qr.type !== "dynamic") {
    throw AppError.badRequest("Only Dynamic QR codes can be enabled or disabled.");
  }

  if (isUsingMemoryStore()) {
    qr.status = status;
    qr.updatedAt = new Date();
    memoryQRs.set(qr.id, qr);
    return qr;
  }

  const { data, error } = await getSupabase()
    .from("qr_codes")
    .update({ status })
    .eq("id", qrId)
    .eq("user_id", userId)
    .select("*")
    .single<QRCodeRow>();

  if (error) throw new Error(error.message);
  return qrFromRow(data);
}

export async function deleteQR(userId: string, qrId: string) {
  const qr = await getOwnedQR(userId, qrId);

  if (isUsingMemoryStore()) {
    memoryQRs.delete(qr.id);
    for (const [scanId, scan] of memoryScans.entries()) {
      if (scan.qrId === qr.id) memoryScans.delete(scanId);
    }
    return;
  }

  // ON DELETE CASCADE on scans.qr_id removes related scans automatically.
  const { error } = await getSupabase().from("qr_codes").delete().eq("id", qr.id).eq("user_id", userId);
  if (error) throw new Error(error.message);
}

export async function getUserStats(userId: string) {
  if (isUsingMemoryStore()) {
    const qrs = Array.from(memoryQRs.values()).filter((qr) => qr.userId === userId);
    const qrNameMap = new Map(qrs.map((qr) => [qr.id, qr.name]));
    const recentScans = Array.from(memoryScans.values())
      .filter((s) => qrNameMap.has(s.qrId))
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, 8);

    return formatUserStats(qrs, recentScans, qrNameMap);
  }

  const supabase = getSupabase();
  const { data: qrRows, error: qrErr } = await supabase
    .from("qr_codes")
    .select("id, name, type, status, scan_count")
    .eq("user_id", userId);

  if (qrErr) throw new Error(qrErr.message);

  const qrs = (qrRows ?? []) as Pick<QRCodeRow, "id" | "name" | "type" | "status" | "scan_count">[];
  const qrIds = qrs.map((q) => q.id);
  const qrNameMap = new Map(qrs.map((q) => [q.id, q.name]));

  let recentScans: ScanRecord[] = [];
  if (qrIds.length > 0) {
    const { data: scanRows, error: scanErr } = await supabase
      .from("scans")
      .select("*")
      .in("qr_id", qrIds)
      .order("timestamp", { ascending: false })
      .limit(8);

    if (scanErr) throw new Error(scanErr.message);
    recentScans = ((scanRows ?? []) as ScanRow[]).map(scanFromRow);
  }

  return formatUserStats(
    qrs.map((q) => ({ type: q.type, status: q.status, scanCount: q.scan_count })),
    recentScans,
    qrNameMap
  );
}

function formatUserStats(
  qrs: { type: string; status: string; scanCount: number }[],
  recentScans: ScanRecord[],
  qrNameMap: Map<string, string>
) {
  let dynamic = 0;
  let staticCount = 0;
  let active = 0;
  let totalScans = 0;

  for (const qr of qrs) {
    if (qr.type === "dynamic") dynamic += 1;
    else staticCount += 1;
    if (qr.status === "active") active += 1;
    totalScans += qr.scanCount;
  }

  return {
    total: qrs.length,
    dynamic,
    static: staticCount,
    active,
    totalScans,
    recentScans: recentScans.map((s) => ({
      id: s.id,
      qrId: s.qrId ?? null,
      qrName: qrNameMap.get(s.qrId) ?? "Deleted QR",
      timestamp: s.timestamp,
      deviceType: s.deviceType ?? "unknown",
      browser: s.browser ?? "Unknown",
      os: s.os ?? "Unknown",
    })),
  };
}
