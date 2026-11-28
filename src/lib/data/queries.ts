import "server-only";
import { requireAdmin } from "@/lib/auth/require-admin";
import { DEMO } from "@/lib/env";
import { rangeToDates, type RangeKey } from "@/lib/range";
import { adminDb } from "@/lib/supabase/admin";
import type {
  ActivityEvent,
  AdminRow,
  AuditAction,
  AuditRow,
  Category,
  ExpenseRow,
  FeedbackItem,
  GroupDetail,
  GroupRow,
  MoneyPage,
  Overview,
  SettlementRow,
  SettlementStatus,
  UserDetail,
  UserFilter,
  UserSort,
  UsersPage,
  Who,
} from "@/lib/types";
import type { UserStatus } from "@/lib/status";
import * as demo from "./demo";

export const PAGE_SIZE = 25;

async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await adminDb().rpc(fn, args);
  if (error) throw new Error(`${fn}: ${error.message}`);
  return data as T;
}

export async function getOverview(range: RangeKey): Promise<Overview> {
  await requireAdmin();
  const { from, to } = rangeToDates(range);
  if (DEMO) return demo.demoOverview(from, to);
  return rpc<Overview>("admin_overview", { p_from: from.toISOString(), p_to: to.toISOString() });
}

export type UsersQuery = { search?: string; status?: UserFilter; sort?: UserSort; page?: number; limit?: number };

export async function getUsers(q: UsersQuery): Promise<UsersPage> {
  await requireAdmin();
  const limit = q.limit ?? PAGE_SIZE;
  const offset = Math.max(0, ((q.page ?? 1) - 1) * limit);
  if (DEMO) return demo.demoUsers({ ...q, limit, offset });
  return rpc<UsersPage>("admin_users", {
    p_search: q.search ?? null,
    p_status: q.status ?? "all",
    p_sort: q.sort ?? "last_seen",
    p_limit: limit,
    p_offset: offset,
  });
}

export async function getUserDetail(id: string): Promise<UserDetail | null> {
  await requireAdmin();
  if (DEMO) return demo.demoUserDetail(id);
  return rpc<UserDetail | null>("admin_user_detail", { p_id: id });
}

export async function getGroups(): Promise<GroupRow[]> {
  await requireAdmin();
  if (DEMO) return demo.demoGroups();
  return rpc<GroupRow[]>("admin_groups");
}

export async function getGroupDetail(id: string): Promise<GroupDetail | null> {
  await requireAdmin();
  if (DEMO) return demo.demoGroupDetail(id);
  return rpc<GroupDetail | null>("admin_group_detail", { p_id: id });
}

export type MoneyQuery = {
  group?: string;
  category?: Category;
  status?: SettlementStatus;
  range?: RangeKey;
  page?: number;
};

export async function getExpenses(q: MoneyQuery): Promise<MoneyPage<ExpenseRow>> {
  return getMoney("expenses", q) as Promise<MoneyPage<ExpenseRow>>;
}

export async function getPayments(q: MoneyQuery): Promise<MoneyPage<SettlementRow>> {
  return getMoney("payments", q) as Promise<MoneyPage<SettlementRow>>;
}

async function getMoney(kind: "expenses" | "payments", q: MoneyQuery) {
  await requireAdmin();
  const dates = q.range && q.range !== "all" ? rangeToDates(q.range) : null;
  const offset = Math.max(0, ((q.page ?? 1) - 1) * PAGE_SIZE);
  if (DEMO) return demo.demoMoney({ kind, ...q, from: dates?.from, to: dates?.to, limit: PAGE_SIZE, offset });
  return rpc<MoneyPage<ExpenseRow> | MoneyPage<SettlementRow>>("admin_money", {
    p_kind: kind,
    p_group: q.group ?? null,
    p_category: q.category ?? null,
    p_status: q.status ?? null,
    p_from: dates?.from.toISOString() ?? null,
    p_to: dates?.to.toISOString() ?? null,
    p_limit: PAGE_SIZE,
    p_offset: offset,
  });
}

export async function getActivity(limit = 12): Promise<ActivityEvent[]> {
  await requireAdmin();
  if (DEMO) return demo.demoActivity(limit);
  return rpc<ActivityEvent[]>("admin_activity", { p_limit: limit });
}

export async function getFeedback(kind: "feature" | "feedback"): Promise<FeedbackItem[]> {
  await requireAdmin();
  if (DEMO) return demo.demoFeedback(kind);
  return rpc<FeedbackItem[]>("admin_feedback", { p_kind: kind });
}

export async function getAudit(action: AuditAction | null, page = 1): Promise<{ total: number; rows: AuditRow[] }> {
  await requireAdmin();
  const offset = (Math.max(1, page) - 1) * 40;
  if (DEMO) return demo.demoAudit(action, 40, offset);
  return rpc("admin_audit", { p_action: action, p_limit: 40, p_offset: offset });
}

export async function getAdmins(): Promise<AdminRow[]> {
  await requireAdmin();
  if (DEMO) return demo.demoAdmins();
  return rpc<AdminRow[]>("admin_admins");
}

export async function getNavCounts(): Promise<{ new_requests: number; new_feedback: number }> {
  await requireAdmin();
  if (DEMO) return demo.demoNavCounts();
  return rpc<{ new_requests: number; new_feedback: number }>("admin_nav_counts").catch(() => ({ new_requests: 0, new_feedback: 0 }));
}

export type SearchResult = {
  users: (Who & { email: string | null; status: UserStatus })[];
  groups: { id: string; name: string; members: number }[];
};

export async function searchEverything(q: string): Promise<SearchResult> {
  await requireAdmin();
  const s = q.trim();
  if (s.length < 2) return { users: [], groups: [] };
  if (DEMO) return demo.demoSearch(s);
  const [users, groups] = await Promise.all([
    rpc<UsersPage>("admin_users", { p_search: s, p_status: "all", p_sort: "name", p_limit: 6, p_offset: 0 }),
    rpc<GroupRow[]>("admin_groups"),
  ]);
  return {
    users: users.rows.map((u) => ({
      id: u.id,
      full_name: u.full_name,
      avatar_url: u.avatar_url,
      deleted: !!u.deleted_at,
      email: u.email,
      status: u.status,
    })),
    groups: groups
      .filter((g) => g.name.toLowerCase().includes(s.toLowerCase()))
      .slice(0, 4)
      .map((g) => ({ id: g.id, name: g.name, members: g.members_active })),
  };
}
