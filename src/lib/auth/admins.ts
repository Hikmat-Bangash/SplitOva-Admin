/** "a@x.com, B@y.com" → ["a@x.com", "b@y.com"] (trimmed, lowercased, no blanks, no duplicates). */
export function parseAdminEmails(raw: string | undefined): string[] {
  if (!raw) return [];
  const out = raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return [...new Set(out)];
}

export function isAdminEmail(email: string | null | undefined, list: string[]): boolean {
  if (!email) return false;
  return list.includes(email.trim().toLowerCase());
}
