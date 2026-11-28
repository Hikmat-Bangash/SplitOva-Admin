import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { DEMO } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { resolveRole, type AdminRole } from "./role";

export type { AdminRole };

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  role: AdminRole;
};

export const DEMO_ADMIN: AdminUser = {
  id: "00000000-0000-4000-8000-000000000001",
  email: "owner@example.com",
  name: "Hikmat Bangash",
  avatar: null,
  role: "owner",
};

/** The signed-in admin, or null. Cached for the length of one request. */
export const getAdmin = cache(async (): Promise<AdminUser | null> => {
  if (DEMO) return DEMO_ADMIN;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const role = await resolveRole(user.id, user.email);
  if (!role) return null;
  const meta = user.user_metadata ?? {};
  return {
    id: user.id,
    email: user.email ?? "",
    name: (meta.full_name as string) ?? (meta.name as string) ?? user.email ?? "Admin",
    avatar: (meta.avatar_url as string) ?? (meta.picture as string) ?? null,
    role,
  };
});

/** Every page and server action calls this first. */
export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAdmin();
  if (!admin) redirect("/login?error=not_admin");
  return admin;
}

export async function requireOwner(): Promise<AdminUser> {
  const admin = await requireAdmin();
  if (admin.role !== "owner") throw new Error("Only an owner can do this.");
  return admin;
}
