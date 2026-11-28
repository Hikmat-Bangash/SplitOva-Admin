"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isAdminEmail, parseAdminEmails } from "@/lib/auth/admins";
import { requireAdmin } from "@/lib/auth/require-admin";
import * as demo from "@/lib/data/demo";
import { DEMO } from "@/lib/env";
import { assertCanActOn, BLOCK_DURATIONS, blockUntil } from "@/lib/guards";
import { adminDb } from "@/lib/supabase/admin";
import type { ActionResult } from "@/lib/types";
import { fail, firstIssue } from "./shared";

const id = z.uuid("Unknown person.");
const reason = z.string().trim().max(500, "Keep the reason under 500 letters.").optional();

/** Is the target an admin (table) or an owner (env list)? */
async function targetIsAdmin(userId: string): Promise<boolean> {
  const db = adminDb();
  const [{ data: role }, { data: prof }] = await Promise.all([
    db.rpc("admin_role_of", { p_user: userId }),
    db.from("profiles").select("email").eq("id", userId).maybeSingle(),
  ]);
  return !!role || isAdminEmail(prof?.email, parseAdminEmails(process.env.SUPER_ADMIN_EMAILS));
}

function refresh(userId: string) {
  revalidatePath("/", "layout");
  revalidatePath(`/users/${userId}`);
}

const BlockInput = z.object({ userId: id, duration: z.enum(["1d", "7d", "30d", "forever"]), reason });

export async function blockUser(input: z.input<typeof BlockInput>): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = BlockInput.safeParse(input);
  if (!parsed.success) return firstIssue(parsed.error.issues);
  const { userId, duration } = parsed.data;
  const until = blockUntil(duration);
  try {
    if (DEMO) {
      demo.demoBlock(admin.id, userId, until, parsed.data.reason ?? null);
    } else {
      assertCanActOn(admin.id, userId, await targetIsAdmin(userId));
      const db = adminDb();
      // Database first: it re-checks the rules and writes the audit log.
      const { error } = await db.rpc("admin_block_user", {
        p_admin: admin.id,
        p_user: userId,
        p_until: until?.toISOString() ?? null,
        p_reason: parsed.data.reason ?? null,
      });
      if (error) throw new Error(error.message);
      const ban = BLOCK_DURATIONS.find((d) => d.value === duration)!.ban;
      const { error: authError } = await db.auth.admin.updateUserById(userId, { ban_duration: ban });
      if (authError) throw new Error(`Blocked in the app, but Supabase sign-in ban failed: ${authError.message}`);
    }
    refresh(userId);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function unblockUser(input: { userId: string }): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = z.object({ userId: id }).safeParse(input);
  if (!parsed.success) return firstIssue(parsed.error.issues);
  const { userId } = parsed.data;
  try {
    if (DEMO) {
      demo.demoUnblock(userId);
    } else {
      const db = adminDb();
      const { error } = await db.rpc("admin_unblock_user", { p_admin: admin.id, p_user: userId });
      if (error) throw new Error(error.message);
      const { error: authError } = await db.auth.admin.updateUserById(userId, { ban_duration: "none" });
      if (authError) throw new Error(`Unblocked in the app, but Supabase sign-in ban wasn't lifted: ${authError.message}`);
    }
    refresh(userId);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

const DeleteInput = z.object({ userId: id, confirm: z.literal("DELETE", "Type DELETE to confirm."), reason });

export async function deleteUser(input: z.input<typeof DeleteInput>): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = DeleteInput.safeParse(input);
  if (!parsed.success) return firstIssue(parsed.error.issues);
  const { userId } = parsed.data;
  try {
    if (DEMO) {
      demo.demoDelete(admin.id, userId, parsed.data.reason ?? null);
    } else {
      assertCanActOn(admin.id, userId, await targetIsAdmin(userId));
      const db = adminDb();
      const { error } = await db.rpc("admin_anonymise_user", {
        p_admin: admin.id,
        p_user: userId,
        p_reason: parsed.data.reason ?? null,
      });
      if (error) throw new Error(error.message);
      // Keep the Auth row (banned) so the same Google account can't sign up again; wipe its profile data.
      const { error: authError } = await db.auth.admin.updateUserById(userId, {
        ban_duration: "876000h",
        user_metadata: { full_name: "Deleted user", name: null, avatar_url: null, picture: null },
      });
      if (authError) throw new Error(`Deleted in the app, but Supabase sign-in ban failed: ${authError.message}`);
    }
    refresh(userId);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

const MessageInput = z.object({
  userId: id,
  title: z.string().trim().min(2, "Please write a title.").max(120, "Keep the title under 120 letters."),
  body: z.string().trim().max(500, "Keep the message under 500 letters.").optional(),
});

export async function sendMessage(input: z.input<typeof MessageInput>): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = MessageInput.safeParse(input);
  if (!parsed.success) return firstIssue(parsed.error.issues);
  const { userId, title, body } = parsed.data;
  try {
    if (DEMO) demo.demoAnnounce(title, body ?? null, userId);
    else {
      const { error } = await adminDb().rpc("admin_send_announcement", {
        p_admin: admin.id,
        p_title: title,
        p_body: body ?? null,
        p_user: userId,
      });
      if (error) throw new Error(error.message);
    }
    revalidatePath(`/users/${userId}`);
    revalidatePath("/audit");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}
