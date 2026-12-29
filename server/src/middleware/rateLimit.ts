import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

const isTest = env.NODE_ENV === "test";

const jsonHandler = (message: string) => ({
  standardHeaders: "draft-7" as const,
  legacyHeaders: false,
  skip: () => isTest,
  message: { success: false, message },
});

/** Login/register: strict to slow brute-force attempts. */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  ...jsonHandler("Too many attempts. Please try again in a few minutes."),
});

/** QR creation. */
export const createLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 100,
  ...jsonHandler("You're creating QR codes too quickly. Please slow down."),
});

/** General authenticated API traffic. */
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  ...jsonHandler("Too many requests. Please try again shortly."),
});

/** Public redirect endpoint: generous per-IP limit, plain-text response. */
export const redirectLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip: () => isTest,
  message: "Too many requests. Please try again shortly.",
});
