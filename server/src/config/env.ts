import "dotenv/config";
import { z } from "zod";

const defaultQrBaseUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}/r`
  : "http://localhost:5000/r";

const envSchema = z
  .object({
    PORT: z.coerce.number().int().positive().default(5000),
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    SUPABASE_URL: z.string().trim().optional().default(""),
    SUPABASE_SERVICE_ROLE_KEY: z.string().trim().optional().default(""),
    JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
    FRONTEND_URL: z.string().default("http://localhost:5173"),
    QR_BASE_URL: z.string().default(defaultQrBaseUrl),
  })
  .superRefine((data, ctx) => {
    const hasUrl = data.SUPABASE_URL.length > 0;
    const hasKey = data.SUPABASE_SERVICE_ROLE_KEY.length > 0;

    if (hasUrl) {
      try {
        const parsedUrl = new URL(data.SUPABASE_URL);
        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          ctx.addIssue({
            code: "custom",
            path: ["SUPABASE_URL"],
            message: "SUPABASE_URL must be an http or https URL",
          });
        }
      } catch {
        ctx.addIssue({
          code: "custom",
          path: ["SUPABASE_URL"],
          message: "SUPABASE_URL must be a valid URL",
        });
      }
    }

    if (hasUrl !== hasKey) {
      ctx.addIssue({
        code: "custom",
        path: [hasUrl ? "SUPABASE_SERVICE_ROLE_KEY" : "SUPABASE_URL"],
        message: "Both SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set together",
      });
    }

    if (data.NODE_ENV === "production" && (!hasUrl || !hasKey)) {
      ctx.addIssue({
        code: "custom",
        path: ["SUPABASE_URL"],
        message: "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required in production",
      });
    }
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment configuration:");
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = {
  ...parsed.data,
  QR_BASE_URL: parsed.data.QR_BASE_URL.replace(/\/+$/, ""),
  FRONTEND_ORIGINS: parsed.data.FRONTEND_URL.split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean),
  isProd: parsed.data.NODE_ENV === "production",
};
