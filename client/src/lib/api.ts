/**
 * Central REST client. Auth uses an HttpOnly cookie set by the backend, so no token
 * is ever stored in JS — requests just include credentials.
 * Never put secrets in VITE_ variables; they are bundled into public JS.
 */
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.PROD ? "" : "http://localhost:5000")
).replace(/\/+$/, "");

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors?: { field: string; message: string }[];

  constructor(status: number, message: string, fieldErrors?: { field: string; message: string }[]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

/** User-facing copy (from the product copy spec). Never surface raw backend errors/stack traces. */
export const ERROR_COPY = {
  network: "Something went wrong. Please check your connection and try again.",
  unavailable: "Our servers are temporarily unavailable. Please try again in a moment.",
  notFound: "This QR code could not be found.",
  unauthorized: "You don't have permission to access this QR code.",
  invalidUrl: "Enter a valid HTTP or HTTPS URL.",
  generic: "Something went wrong. Please try again.",
} as const;

type Method = "GET" | "POST" | "PATCH" | "DELETE";

let onUnauthorized: (() => void) | null = null;
/** Registered by the auth layer so a 401 anywhere clears the session. */
export function setUnauthorizedHandler(fn: () => void) {
  onUnauthorized = fn;
}

async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      credentials: "include",
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, ERROR_COPY.network);
  }

  let payload: { success?: boolean; data?: T; message?: string; errors?: { field: string; message: string }[] } | null =
    null;
  try {
    payload = await res.json();
  } catch {
    // Non-JSON (e.g. proxy error page)
  }

  if (!res.ok || payload?.success === false) {
    if (res.status === 401 && !path.startsWith("/api/auth/login")) onUnauthorized?.();

    let message = payload?.message;
    if (!message) {
      if (res.status >= 500) message = ERROR_COPY.unavailable;
      else if (res.status === 404) message = ERROR_COPY.notFound;
      else if (res.status === 403) message = ERROR_COPY.unauthorized;
      else message = ERROR_COPY.generic;
    }
    if (res.status >= 500) message = ERROR_COPY.unavailable;
    throw new ApiError(res.status, message, payload?.errors);
  }

  return payload?.data as T;
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body ?? {}),
  patch: <T>(path: string, body: unknown) => request<T>("PATCH", path, body),
  delete: <T>(path: string) => request<T>("DELETE", path),
};

export function getErrorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  return ERROR_COPY.generic;
}
