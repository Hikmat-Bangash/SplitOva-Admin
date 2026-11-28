"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth/require-admin";
import * as demo from "@/lib/data/demo";
import { DEMO } from "@/lib/env";
import { adminDb } from "@/lib/supabase/admin";
import type { ActionResult } from "@/lib/types";
import { fail, firstIssue } from "./shared";

export async function addAdmin(input: { email: string }): Promise<ActionResult> {
  try {
    const owner = await requireOwner();
    const parsed = z.object({ email: z.email("That doesn't look like an email.") }).safeParse(input);
    if (!parsed.success) return firstIssue(parsed.error.issues);
    if (DEMO) demo.demoAddAdmin(parsed.data.email);
    else {
      const { error } = await adminDb().rpc("admin_add_admin", { p_admin: owner.id, p_email: parsed.data.email });
      if (error) throw new Error(error.message);
    }
    revalidatePath("/settings");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function removeAdmin(input: { userId: string }): Promise<ActionResult> {
  try {
    const owner = await requireOwner();
    const parsed = z.object({ userId: z.uuid() }).safeParse(input);
    if (!parsed.success) return firstIssue(parsed.error.issues);
    if (DEMO) demo.demoRemoveAdmin(owner.id, parsed.data.userId);
    else {
      const { error } = await adminDb().rpc("admin_remove_admin", { p_admin: owner.id, p_user: parsed.data.userId });
      if (error) throw new Error(error.message);
    }
    revalidatePath("/settings");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}
