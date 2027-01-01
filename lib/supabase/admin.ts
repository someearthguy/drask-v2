import { createClient, type SupabaseClient } from "@supabase/supabase-js"

let cachedClient: SupabaseClient | null = null

/**
 * Service-role client for server-only cache tables that have RLS enabled and no
 * public policies. Never import this from a client component.
 */
export function getSupabaseAdminClient(): SupabaseClient | null {
  if (cachedClient) return cachedClient

  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "").trim()
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.SUPABASE_SECRET_KEY ??
    ""
  ).trim()

  if (!url || !key) return null

  cachedClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
  return cachedClient
}
