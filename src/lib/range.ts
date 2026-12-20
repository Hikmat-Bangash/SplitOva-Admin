export type RangeKey = "7d" | "30d" | "90d" | "all";

export const RANGES: { key: RangeKey; label: string; short: string }[] = [
  { key: "7d", label: "7 days", short: "7D" },
  { key: "30d", label: "30 days", short: "30D" },
  { key: "90d", label: "90 days", short: "90D" },
  { key: "all", label: "All time", short: "All" },
];

const DAY = 86_400_000;
const PK_OFFSET = 5 * 3600_000;
/** Splitova (formerly Hisaab Barabar) launched in 2026. */
const LAUNCH = Date.UTC(2026, 0, 1) - PK_OFFSET;

export function isRangeKey(v: unknown): v is RangeKey {
  return v === "7d" || v === "30d" || v === "90d" || v === "all";
}

/** Midnight in Pakistan for the day `d` falls on. */
function pkMidnight(d: Date): number {
  const local = d.getTime() + PK_OFFSET;
  return local - (local % DAY) - PK_OFFSET;
}

/** The selected period (whole Pakistan days ending today) and the same-length period before it. */
export function rangeToDates(key: RangeKey, now: Date = new Date()): { from: Date; to: Date; prevFrom: Date } {
  if (key === "all") return { from: new Date(LAUNCH), to: now, prevFrom: new Date(LAUNCH) };
  const days = key === "7d" ? 7 : key === "30d" ? 30 : 90;
  const from = pkMidnight(now) - (days - 1) * DAY;
  return { from: new Date(from), to: now, prevFrom: new Date(from - days * DAY) };
}
