export function supabaseUrl() {
  const v = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!v) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL — copy .env.example to .env.local");
  return v;
}

export function supabaseKey() {
  const v = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!v) throw new Error("Missing NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY — copy .env.example to .env.local");
  return v;
}

export const MAIN_APP_URL = process.env.NEXT_PUBLIC_MAIN_APP_URL ?? "http://localhost:3000";

/** Sample data without sign-in, for local design work. Never on in a production build. */
export const DEMO = process.env.NODE_ENV !== "production" && process.env.ADMIN_DEMO === "1";

/** Own cookie name, so signing in/out here never touches the main app's session. */
export const COOKIE_NAME = "sb-hisaab-admin";
