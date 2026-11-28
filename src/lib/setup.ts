import { parseAdminEmails } from "./auth/admins";

/** Server env vars the console can't work without (names only, never values). */
export function missingServerEnv(env: Record<string, string | undefined>): string[] {
  const missing: string[] = [];
  if (!env.SUPABASE_SERVICE_ROLE_KEY?.trim()) missing.push("SUPABASE_SERVICE_ROLE_KEY");
  if (parseAdminEmails(env.SUPER_ADMIN_EMAILS).length === 0) missing.push("SUPER_ADMIN_EMAILS");
  return missing;
}
