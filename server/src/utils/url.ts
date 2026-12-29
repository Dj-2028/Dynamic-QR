import { z } from "zod";
import { env } from "../config/env.js";

const MAX_URL_LENGTH = 2048;

/**
 * Accepts only absolute http/https URLs. Rejects javascript:, data:, malformed URLs,
 * credentials in URLs, and URLs pointing back at our own redirect endpoint (redirect loops).
 */
export function validateDestinationUrl(raw: string): string {
  const value = raw.trim();
  if (!value || value.length > MAX_URL_LENGTH) {
    throw new Error("Enter a valid HTTP or HTTPS URL.");
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Enter a valid HTTP or HTTPS URL.");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are supported.");
  }
  if (!url.hostname) {
    throw new Error("Enter a valid HTTP or HTTPS URL.");
  }
  if (url.username || url.password) {
    throw new Error("URLs containing credentials are not allowed.");
  }

  const qrBase = new URL(env.QR_BASE_URL);
  if (url.host === qrBase.host && url.pathname.startsWith(qrBase.pathname + "/")) {
    throw new Error("A QR destination cannot point to another QR redirect link.");
  }

  return url.toString();
}

export const destinationUrlSchema = z.string().transform((val, ctx) => {
  try {
    return validateDestinationUrl(val);
  } catch (err) {
    ctx.addIssue({ code: "custom", message: (err as Error).message });
    return z.NEVER;
  }
});
