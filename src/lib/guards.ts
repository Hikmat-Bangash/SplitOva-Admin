export type BlockDuration = "1d" | "7d" | "30d" | "forever";

export const BLOCK_DURATIONS: { value: BlockDuration; label: string; ban: string }[] = [
  { value: "1d", label: "1 day", ban: "24h" },
  { value: "7d", label: "7 days", ban: "168h" },
  { value: "30d", label: "30 days", ban: "720h" },
  { value: "forever", label: "Until I unblock", ban: "876000h" },
];

/** Same rule as the database: never yourself, never another admin. */
export function assertCanActOn(actorId: string, targetId: string, targetIsAdmin: boolean): void {
  if (actorId === targetId) throw new Error("You can't do this to your own account.");
  if (targetIsAdmin) throw new Error("You can't block or delete another admin.");
}

/** When a block ends, or null for "until I unblock". */
export function blockUntil(d: BlockDuration, now: Date = new Date()): Date | null {
  const days = d === "1d" ? 1 : d === "7d" ? 7 : d === "30d" ? 30 : null;
  return days === null ? null : new Date(now.getTime() + days * 86_400_000);
}
