import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    testTimeout: 60_000,
    hookTimeout: 120_000,
    fileParallelism: false,
    env: {
      NODE_ENV: "test",
      JWT_SECRET: "test_secret_that_is_definitely_long_enough_123456",
      FRONTEND_URL: "http://localhost:5173",
      QR_BASE_URL: "http://localhost:5000/r",
      SUPABASE_URL: "",
      SUPABASE_SERVICE_ROLE_KEY: "",
    },
  },
});
