import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { CreateQRInput, DashboardStats, QRAnalytics, QRCode, QRList, QRType, UpdateQRInput } from "@/types";

export const qrKeys = {
  all: ["qr"] as const,
  list: (params: QRListParams) => ["qr-list", params] as const,
  detail: (id: string) => ["qr-detail", id] as const,
  analytics: (id: string, days: number) => ["qr-analytics", id, days] as const,
  stats: ["qr-stats"] as const,
};

export interface QRListParams {
  search?: string;
  type?: QRType;
  page?: number;
  limit?: number;
}

function toQuery(params: QRListParams) {
  const q = new URLSearchParams();
  if (params.search) q.set("search", params.search);
  if (params.type) q.set("type", params.type);
  if (params.page) q.set("page", String(params.page));
  if (params.limit) q.set("limit", String(params.limit));
  const s = q.toString();
  return s ? `?${s}` : "";
}

export function useQRList(params: QRListParams) {
  return useQuery({
    queryKey: qrKeys.list(params),
    queryFn: () => api.get<QRList>(`/api/qr${toQuery(params)}`),
    placeholderData: keepPreviousData,
  });
}

export function useQRStats() {
  return useQuery({ queryKey: qrKeys.stats, queryFn: () => api.get<DashboardStats>("/api/qr/stats") });
}

export function useQR(id: string) {
  return useQuery({ queryKey: qrKeys.detail(id), queryFn: () => api.get<QRCode>(`/api/qr/${id}`), retry: false });
}

export function useQRAnalytics(id: string, days = 30) {
  return useQuery({
    queryKey: qrKeys.analytics(id, days),
    queryFn: () => api.get<QRAnalytics>(`/api/qr/${id}/analytics?days=${days}`),
    retry: false,
  });
}

/** Invalidate list/stats after any mutation and seed detail cache with the fresh record. */
function useQRInvalidation() {
  const qc = useQueryClient();
  return (qr?: QRCode) => {
    if (qr) qc.setQueryData(qrKeys.detail(qr.id), qr);
    qc.invalidateQueries({ queryKey: ["qr-list"] });
    qc.invalidateQueries({ queryKey: qrKeys.stats });
  };
}

export function useCreateQR() {
  const invalidate = useQRInvalidation();
  return useMutation({
    mutationFn: (input: CreateQRInput) => api.post<QRCode>("/api/qr", input),
    onSuccess: (qr) => invalidate(qr),
  });
}

export function useUpdateQR(id: string) {
  const invalidate = useQRInvalidation();
  return useMutation({
    mutationFn: (input: UpdateQRInput) => api.patch<QRCode>(`/api/qr/${id}`, input),
    onSuccess: (qr) => invalidate(qr),
  });
}

export function useSetQRStatus(id: string) {
  const invalidate = useQRInvalidation();
  return useMutation({
    mutationFn: (status: "active" | "disabled") =>
      api.post<QRCode>(`/api/qr/${id}/${status === "active" ? "enable" : "disable"}`),
    onSuccess: (qr) => invalidate(qr),
  });
}

export function useDeleteQR() {
  const qc = useQueryClient();
  const invalidate = useQRInvalidation();
  return useMutation({
    mutationFn: (id: string) => api.delete<null>(`/api/qr/${id}`),
    onSuccess: (_d, id) => {
      qc.removeQueries({ queryKey: qrKeys.detail(id) });
      qc.removeQueries({ queryKey: ["qr-analytics", id] });
      invalidate();
    },
  });
}
