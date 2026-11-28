import "server-only";
import type { ActionResult } from "@/lib/types";

export function fail(e: unknown): { ok: false; error: string } {
  const msg = e instanceof Error ? e.message : String(e);
  // Postgres raise exception text arrives as-is; strip the rpc name prefix we add in queries.ts.
  return { ok: false, error: msg.replace(/^admin_[a-z_]+: /, "") };
}

export function firstIssue(issues: { message: string }[]): ActionResult<never> {
  return { ok: false, error: issues[0]?.message ?? "Please check the form." };
}
