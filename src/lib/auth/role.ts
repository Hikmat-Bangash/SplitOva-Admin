import "server-only";
import { adminDb } from "@/lib/supabase/admin";
import { isAdminEmail, parseAdminEmails } from "./admins";

export type AdminRole = "owner" | "admin";

/**
 * Owner if the email is in SUPER_ADMIN_EMAILS (saved to app_admins as owner),
 * otherwise whatever app_admins says, otherwise null.
 */
export async function resolveRole(userId: string, email: string | null | undefined): Promise<AdminRole | null> {
  const db = adminDb();
  const { data: current } = await db.rpc("admin_role_of", { p_user: userId });
  if (isAdminEmail(email, parseAdminEmails(process.env.SUPER_ADMIN_EMAILS))) {
    if (current !== "owner") await db.rpc("admin_ensure_owner", { p_user: userId });
    return "owner";
  }
  return current === "owner" || current === "admin" ? current : null;
}
