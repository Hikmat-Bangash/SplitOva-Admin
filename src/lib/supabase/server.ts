import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { COOKIE_NAME, supabaseKey, supabaseUrl } from "@/lib/env";

/** The signed-in admin's own session. Used only to know WHO is signed in. */
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl(), supabaseKey(), {
    cookieOptions: { name: COOKIE_NAME },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) cookieStore.set(name, value, options);
        } catch {
          // Called from a Server Component — the proxy refreshes the session instead.
        }
      },
    },
  });
}
