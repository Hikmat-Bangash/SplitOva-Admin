"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/require-admin";
import * as demo from "@/lib/data/demo";
import { getActivity, searchEverything } from "@/lib/data/queries";
import { DEMO } from "@/lib/env";
import { adminDb } from "@/lib/supabase/admin";
import type { ActionResult } from "@/lib/types";
import { fail, firstIssue } from "./shared";

const StatusInput = z.object({
  id: z.uuid(),
  status: z.enum(["new", "seen", "planned", "done"]),
  note: z.string().max(2000, "Keep the note under 2000 letters.").nullable().optional(),
  notify: z.boolean().default(false),
});

/** Change a feature request's / feedback's status, save the private note, optionally tell the person. */
export async function setFeedbackStatus(input: z.input<typeof StatusInput>): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = StatusInput.safeParse(input);
  if (!parsed.success) return firstIssue(parsed.error.issues);
  const { id, status, note, notify } = parsed.data;
  try {
    if (DEMO) demo.demoSetFeedbackStatus(id, status, note ?? null, notify);
    else {
      const { error } = await adminDb().rpc("admin_set_feedback_status", {
        p_admin: admin.id,
        p_id: id,
        p_status: status,
        p_note: note ?? null,
        p_notify: notify,
      });
      if (error) throw new Error(error.message);
    }
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

const AnnounceInput = z.object({
  title: z.string().trim().min(2, "Please write a title.").max(80, "Keep the title under 80 letters."),
  body: z.string().trim().max(300, "Keep the message under 300 letters.").optional(),
  userId: z.uuid().nullable().optional(),
});

export async function sendAnnouncement(input: z.input<typeof AnnounceInput>): Promise<ActionResult<{ sent: number }>> {
  const admin = await requireAdmin();
  const parsed = AnnounceInput.safeParse(input);
  if (!parsed.success) return firstIssue(parsed.error.issues);
  const { title, body, userId } = parsed.data;
  try {
    let sent: number;
    if (DEMO) sent = demo.demoAnnounce(title, body ?? null, userId ?? null);
    else {
      const { data, error } = await adminDb().rpc("admin_send_announcement", {
        p_admin: admin.id,
        p_title: title,
        p_body: body ?? null,
        p_user: userId ?? null,
      });
      if (error) throw new Error(error.message);
      sent = data as number;
    }
    revalidatePath("/announcements");
    revalidatePath("/audit");
    return { ok: true, data: { sent } };
  } catch (e) {
    return fail(e);
  }
}

/** Polled by the Live activity card. */
export async function loadActivity() {
  return getActivity(12);
}

/** ⌘K search. */
export async function search(q: string) {
  return searchEverything(String(q).slice(0, 80));
}
