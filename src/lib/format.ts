/** Money is stored in paisa (Rs 1 = 100). */
const whole = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const withPaisa = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 34820000 → "Rs 3,48,200"; 12050 → "Rs 120.50" */
export function rs(paisa: number): string {
  const n = Number(paisa) || 0;
  const abs = Math.abs(n);
  const body = abs % 100 === 0 ? whole.format(abs / 100) : withPaisa.format(abs / 100);
  return `${n < 0 ? "-" : ""}Rs ${body}`;
}

const trim = (v: number, digits: number) => String(Number(v.toFixed(digits)));

/** Short form for tiles: "Rs 3.48L", "Rs 1.2Cr", "Rs 18,451". */
export function rsCompact(paisa: number): string {
  const n = Number(paisa) || 0;
  const rupees = Math.abs(n) / 100;
  const sign = n < 0 ? "-" : "";
  if (rupees >= 1e7) return `${sign}Rs ${trim(rupees / 1e7, 2)}Cr`;
  if (rupees >= 1e5) return `${sign}Rs ${trim(rupees / 1e5, 2)}L`;
  return `${sign}Rs ${whole.format(Math.round(rupees))}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const PK_OFFSET_MS = 5 * 3600_000; // Pakistan is UTC+5 all year

/** The calendar date in Pakistan as a UTC-based Date (read with getUTC*). */
export function pkDate(d: Date): Date {
  return new Date(d.getTime() + PK_OFFSET_MS);
}

/** "12 Oct" this year, "12 Oct 2025" otherwise. */
export function shortDate(iso: string | Date, now: Date = new Date()): string {
  const d = pkDate(new Date(iso));
  const label = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
  return d.getUTCFullYear() === pkDate(now).getUTCFullYear() ? label : `${label} ${d.getUTCFullYear()}`;
}

/** "12 Oct 2026" */
export function fullDate(iso: string | Date): string {
  const d = pkDate(new Date(iso));
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** "12 Oct 2026, 8:14 pm" (Pakistan time) */
export function dateTime(iso: string | Date): string {
  const d = pkDate(new Date(iso));
  const h = d.getUTCHours();
  const m = String(d.getUTCMinutes()).padStart(2, "0");
  return `${fullDate(iso)}, ${h % 12 || 12}:${m} ${h < 12 ? "am" : "pm"}`;
}

export function timeAgo(iso: string | null | undefined, now: Date = new Date()): string {
  if (!iso) return "Never";
  const diff = now.getTime() - new Date(iso).getTime();
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours}h ago`;
  if (hours < 48) return "Yesterday";
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} days ago`;
  return shortDate(iso, now);
}

/** Whole-percent change, or null when the previous value is 0. */
export function pctChange(cur: number, prev: number): number | null {
  if (!prev) return null;
  return Math.round(((cur - prev) / prev) * 100);
}

export function initials(name: string | null | undefined): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const AVATAR_COLORS = ["#0f766e", "#7c3aed", "#0284c7", "#be123c", "#c2410c", "#4d7c0f", "#a21caf", "#0e7490"];

export function avatarColor(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n.toLocaleString("en-IN")} ${n === 1 ? one : many}`;
}
