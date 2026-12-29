import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "./env.js";

let supabaseClient: SupabaseClient | null = null;
let usingMemoryStore = false;

export function isSupabaseConfigured(): boolean {
  return Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY);
}

export function isUsingMemoryStore(): boolean {
  return usingMemoryStore;
}

function createSupabaseClient(): SupabaseClient {
  if (env.SUPABASE_SERVICE_ROLE_KEY.startsWith("sb_publishable_")) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is set to a publishable key (sb_publishable_...). Use your Secret key (sb_secret_...) or legacy service_role key from Supabase Project Settings -> API Keys."
    );
  }

  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function getSupabase(): SupabaseClient {
  if (!supabaseClient) {
    if (!isSupabaseConfigured()) {
      throw new Error("Supabase client is not initialized");
    }
    supabaseClient = createSupabaseClient();
  }
  return supabaseClient;
}

export async function connectDB(): Promise<void> {
  if (!isSupabaseConfigured()) {
    if (env.isProd) {
      throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required in production");
    }
    usingMemoryStore = true;
    supabaseClient = null;
    console.warn("⚠  SUPABASE_URL not set — using in-memory store (data resets on restart).");
    return;
  }

  usingMemoryStore = false;
  supabaseClient = createSupabaseClient();

  // Verify connectivity and schema presence at startup.
  const { error } = await supabaseClient.from("users").select("id").limit(1);
  if (error) {
    throw new Error(`Failed to connect to Supabase: ${error.message || error.code || "Unknown error"}`);
  }
  console.log("✓ Supabase connected");
}

export async function disconnectDB(): Promise<void> {
  supabaseClient = null;
}
