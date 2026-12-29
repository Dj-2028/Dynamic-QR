import { createApp } from "./app.js";

// Serverless entrypoint for Vercel Functions (Express runtime).
// Local development continues to use src/server.ts.
const app = createApp();

export default app;
