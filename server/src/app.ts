import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import authRoutes from "./routes/auth.routes.js";
import qrRoutes from "./routes/qr.routes.js";
import redirectRoutes from "./routes/redirect.routes.js";
import { apiLimiter } from "./middleware/rateLimit.js";
import { errorHandler, notFoundHandler } from "./middleware/error.js";

export function createApp() {
  const app = express();

  // Behind a proxy (Render/Railway/Fly) so rate limiting sees the real client IP.
  if (env.isProd) app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(helmet());
  app.use(express.json({ limit: "20kb" }));
  app.use(cookieParser());

  app.get("/health", (_req, res) => {
    res.json({ success: true, data: { status: "ok" } });
  });

  // Public redirect endpoint — no CORS needed (it's a top-level navigation).
  app.use("/r", redirectRoutes);

  app.use(
    "/api",
    cors({
      origin(origin, cb) {
        // Allow same-origin/non-browser requests (no Origin header) and the allowlist.
        if (!origin || env.FRONTEND_ORIGINS.includes(origin)) return cb(null, true);
        return cb(null, false);
      },
      credentials: true,
    }),
    apiLimiter
  );
  app.use("/api/auth", authRoutes);
  app.use("/api/qr", qrRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);
 
  return app;
}
 export default createApp();

