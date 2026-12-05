import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function envValue(name: string) {
  return process.env[name]?.trim() ?? "";
}

export function supabaseConfig() {
  const url = envValue("SUPABASE_URL");
  const publishableKey = envValue("SUPABASE_PUBLISHABLE_KEY");
  const secretKey = envValue("SUPABASE_SECRET_KEY");
  const jwksUrl = envValue("SUPABASE_JWKS_URL");
  return {
    url,
    publishableKey,
    secretKey,
    jwksUrl,
    configured: url.length > 0 && secretKey.length > 0,
  };
}

export function supabaseAdmin(): SupabaseClient | null {
  const { url, secretKey, configured } = supabaseConfig();
  if (!configured) return null;
  return createClient(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
