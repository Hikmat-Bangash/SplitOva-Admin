import type { UserStatus } from "./status";

/** A person as other rows reference them. */
export type Who = { id: string; full_name: string; avatar_url: string | null; deleted: boolean };

export type Category = "food" | "groceries" | "travel" | "fun" | "bills" | "shopping" | "rent" | "other";

export type UserRow = {
  id: string;
  full_name: string;
  email: string | null;
  avatar_url: string | null;
  created_at: string;
  last_seen_at: string | null;
  last_sign_in_at: string | null;
  provider: string;
  blocked_at: string | null;
  blocked_until: string | null;
  deleted_at: string | null;
  status: UserStatus;
  block_reason: string | null;
  groups: number;
  expenses: number;
  /** paisa */
  paid: number;
  /** paisa; + friends owe them, - they owe */
  net: number;
  is_admin: boolean;
  admin_role: "owner" | "admin" | null;
};

export type UserCounts = { all: number; active: number; blocked: number; deleted: number; no_group: number };
export type UsersPage = { total: number; counts: UserCounts; rows: UserRow[] };
export type UserSort = "last_seen" | "joined" | "name" | "paid" | "expenses";
export type UserFilter = "all" | UserStatus;

export type ExpenseRow = {
  id: string;
  title: string;
  description: string | null;
  category: Category;
  amount: number;
  spent_at: string;
  created_at: string;
  split_type: "equal" | "exact" | "shares";
  group: { id: string; name: string };
  paid_by: Who | null;
  created_by: Who | null;
  people: number;
};

export type SettlementStatus = "pending" | "confirmed" | "rejected";

export type SettlementRow = {
  id: string;
  amount: number;
  status: SettlementStatus;
  note: string | null;
  created_at: string;
  responded_at: string | null;
  group: { id: string; name: string };
  from: Who | null;
  to: Who | null;
  created_by: Who | null;
};

export type AuditAction =
  | "block"
  | "unblock"
  | "delete"
  | "message"
  | "announcement"
  | "feedback_status"
  | "admin_add"
  | "admin_remove";

export type AuditRow = {
  id: string;
  action: AuditAction;
  reason: string | null;
  details: Record<string, unknown>;
  created_at: string;
  admin: Who | null;
  target?: Who | null;
};

export type FeedbackStatus = "new" | "seen" | "planned" | "done";
export type Priority = "nice" | "important" | "must";

export type FeedbackItem = {
  id: string;
  kind: "feature" | "feedback";
  title: string | null;
  topic: string | null;
  priority: Priority | null;
  rating: number | null;
  message: string;
  meta: { group_id?: string; path?: string; installed?: boolean; screen?: string; user_agent?: string };
  status: FeedbackStatus;
  admin_note: string | null;
  created_at: string;
  updated_at: string | null;
  requester: Who | null;
  requester_email: string | null;
  group: { id: string; name: string } | null;
};

export type UserDetail = {
  profile: UserRow;
  stats: { settlements: number; reminders_sent: number; active_days_30: number };
  groups: {
    id: string;
    name: string;
    role: "admin" | "member";
    joined_at: string;
    removed_at: string | null;
    members: number;
    net: number;
  }[];
  expenses: ExpenseRow[];
  settlements: SettlementRow[];
  feedback: Pick<FeedbackItem, "id" | "kind" | "title" | "message" | "rating" | "priority" | "status" | "created_at">[];
  history: AuditRow[];
};

export type GroupRow = {
  id: string;
  name: string;
  invite_code: string;
  created_at: string;
  creator: Who | null;
  admin: Who | null;
  members_active: number;
  members_removed: number;
  expenses: number;
  tracked: number;
  pending_count: number;
  pending_amount: number;
  open_amount: number;
  last_activity: string;
};

export type GroupDetail = {
  group: GroupRow;
  members: {
    user: Who;
    role: "admin" | "member";
    joined_at: string;
    removed_at: string | null;
    status: UserStatus;
    net: number;
  }[];
  expenses: ExpenseRow[];
  settlements: SettlementRow[];
};

export type MoneyPage<T> = { total: number; sum: number; rows: T[] };

export type ActivityKind =
  | "expense"
  | "payment_pending"
  | "payment_confirmed"
  | "payment_rejected"
  | "joined"
  | "signup"
  | "feature"
  | "feedback"
  | "reminder";

export type ActivityEvent = {
  kind: ActivityKind;
  at: string;
  actor: Who | null;
  target: Who | null;
  group: { id: string; name: string } | null;
  title: string | null;
  amount: number | null;
  rating: number | null;
  ref: string;
};

export type DailyPoint = {
  day: string;
  active: number;
  signups: number;
  expenses: number;
  money: number;
  groups: number;
  pending: number;
};

export type Overview = {
  kpis: {
    users: number;
    users_before: number;
    users_new: number;
    users_prev_new: number;
    active_7d: number;
    active_prev_7d: number;
    groups: number;
    groups_before: number;
    groups_new: number;
    money_tracked: number;
    money_prev: number;
    expenses: number;
    expenses_prev: number;
    pending_count: number;
    pending_amount: number;
    open_requests: number;
    new_requests: number;
    new_feedback: number;
    avg_rating: number | null;
  };
  daily: DailyPoint[];
  categories: { category: Category; amount: number }[];
  weekly: { week_start: string; spent: number; paid_back: number }[];
  heat: { dow: number; block: number; count: number }[];
  attention: {
    blocked: number;
    blocks_ending_soon: number;
    stale_pending: number;
    stale_pending_amount: number;
    no_group: number;
    new_feedback: number;
    new_requests: number;
  };
  newest: {
    id: string;
    full_name: string;
    avatar_url: string | null;
    created_at: string;
    status: UserStatus;
    group_name: string | null;
    created_group: boolean;
  }[];
  top_groups: GroupRow[];
};

export type AdminRow = {
  user: Who;
  email: string | null;
  role: "owner" | "admin";
  added_by: Who | null;
  created_at: string;
};

export type ActionResult<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };
