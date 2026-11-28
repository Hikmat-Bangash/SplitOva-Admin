export type UserStatus = "active" | "blocked" | "deleted" | "no_group";

export type StatusInput = {
  blocked_at: string | null;
  blocked_until: string | null;
  deleted_at: string | null;
  groups: number;
};

/** deleted > blocked (still running) > no group > active */
export function userStatus(u: StatusInput, now: Date = new Date()): UserStatus {
  if (u.deleted_at) return "deleted";
  if (u.blocked_at && (!u.blocked_until || new Date(u.blocked_until).getTime() > now.getTime())) return "blocked";
  if (!u.groups) return "no_group";
  return "active";
}

export const STATUS_LABEL: Record<UserStatus, string> = {
  active: "Active",
  blocked: "Blocked",
  deleted: "Deleted",
  no_group: "No group",
};
