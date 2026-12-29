import { z } from "zod";
import { destinationUrlSchema } from "../utils/url.js";

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(254),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required").max(128),
});

export const createQRSchema = z.object({
  name: z.string().trim().min(1, "QR name is required").max(100),
  type: z.enum(["static", "dynamic"]),
  destinationUrl: destinationUrlSchema,
  description: z.string().trim().max(500).optional().default(""),
});

export const updateQRSchema = z
  .object({
    name: z.string().trim().min(1, "QR name is required").max(100).optional(),
    destinationUrl: destinationUrlSchema.optional(),
    description: z.string().trim().max(500).optional(),
  })
  .strict()
  .refine((v) => Object.keys(v).length > 0, { message: "Nothing to update" });

export const listQRQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  type: z.enum(["static", "dynamic"]).optional(),
  status: z.enum(["active", "disabled"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const resourceIdSchema = z.string().uuid("Invalid id");

export const redirectCodeSchema = z.string().regex(/^[A-Za-z0-9]{6,16}$/);

export const analyticsQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(365).default(30),
});
