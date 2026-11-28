import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { COOKIE_NAME, supabaseKey, supabaseUrl } from "@/lib/env";

let client: SupabaseClient | undefined;

export function createClient(): SupabaseClient {
  client ??= createBrowserClient(supabaseUrl(), supabaseKey(), { cookieOptions: { name: COOKIE_NAME } });
  return client;
}
