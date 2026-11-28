import "server-only";
import { DEMO_ADMIN } from "@/lib/auth/require-admin";
import { userStatus } from "@/lib/status";
import type {
  ActivityEvent,
  AdminRow,
  AuditAction,
  AuditRow,
  Category,
  ExpenseRow,
  FeedbackItem,
  FeedbackStatus,
  GroupDetail,
  GroupRow,
  MoneyPage,
  Overview,
  Priority,
  SettlementRow,
  SettlementStatus,
  UserDetail,
  UserFilter,
  UserRow,
  UserSort,
  UsersPage,
  Who,
} from "@/lib/types";

/*
 * Sample data for ADMIN_DEMO=1 (local design work only, never in production).
 * It mirrors the admin_* SQL functions closely enough to exercise every screen,
 * and it is mutable so Block / Delete / Announce can be tried out.
 */

let seed = 20261128;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const pick = <T,>(a: readonly T[]) => a[Math.floor(rand() * a.length)];
const NOW = Date.now();
const DAY = 86_400_000;
const ago = (days: number, jitterHours = 0) => new Date(NOW - days * DAY - Math.floor(rand() * jitterHours * 3600_000)).toISOString();
const uid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

type P = {
  id: string;
  full_name: string;
  email: string | null;
  avatar_url: string | null;
  created_at: string;
  last_seen_at: string | null;
  last_sign_in_at: string | null;
  blocked_at: string | null;
  blocked_until: string | null;
  deleted_at: string | null;
};
type G = { id: string; name: string; invite_code: string; created_at: string; created_by: string };
type M = { group_id: string; user_id: string; role: "admin" | "member"; joined_at: string; removed_at: string | null };
type E = {
  id: string;
  group_id: string;
  title: string;
  description: string | null;
  category: Category;
  amount: number;
  paid_by: string;
  created_by: string;
  spent_at: string;
  created_at: string;
  splits: { user_id: string; share: number }[];
};
type S = {
  id: string;
  group_id: string;
  from_user: string;
  to_user: string;
  amount: number;
  status: SettlementStatus;
  note: string | null;
  created_at: string;
  responded_at: string | null;
  created_by: string;
};
type F = Omit<FeedbackItem, "requester" | "requester_email" | "group"> & { user_id: string };
type A = { id: string; admin_id: string; action: AuditAction; target_user: string | null; reason: string | null; details: Record<string, unknown>; created_at: string };
type N = { user_id: string; actor_id: string; type: string; amount: number | null; group_id: string | null; created_at: string; id: string };

const NAMES = [
  "Hikmat Bangash", "Ali Raza", "Usman Khan", "Bilal Ahmed", "Hamza Shah", "Zain Malik", "Fahad Iqbal", "Ayesha Noor",
  "Saad Qureshi", "Hira Siddiqui", "Omar Farooq", "Sana Javed", "Ahmed Nawaz", "Maryam Tariq", "Danish Ali", "Fatima Zahra",
  "Taha Mirza", "Iqra Aziz", "Haris Sohail", "Mahnoor Baloch", "Shahzaib Afridi", "Zoya Rehman", "Waleed Anwar", "Amna Ilyas",
  "Kashif Abbasi", "Noor Fatima", "Junaid Akram", "Rabia Kanwal", "Asad Umar", "Laiba Khan", "Faizan Haider", "Areeba Habib",
  "Hassan Raza", "Mehwish Hayat", "Arsalan Khan", "Sadia Imam", "Rizwan Ahmed", "Komal Aziz", "Imran Yousaf", "Eman Suleman",
  "Shoaib Malik", "Nida Yasir",
];

const profiles: P[] = NAMES.map((full_name, i) => {
  const created = i === 0 ? ago(70) : ago(Math.floor(2 + rand() * 66), 20);
  const seenDays = rand() < 0.65 ? rand() * 3 : rand() * 25;
  return {
    id: i === 0 ? DEMO_ADMIN.id : uid(i),
    full_name,
    email: `${full_name.toLowerCase().replace(/[^a-z]+/g, ".")}@gmail.com`,
    avatar_url: null,
    created_at: created,
    last_seen_at: new Date(Math.max(new Date(created).getTime(), NOW - seenDays * DAY)).toISOString(),
    last_sign_in_at: ago(Math.floor(seenDays) + 1),
    blocked_at: null,
    blocked_until: null,
    deleted_at: null,
  };
});
profiles[0].last_seen_at = new Date(NOW - 5 * 60_000).toISOString();

const GROUP_NAMES = ["Hostel 4B", "Trip to Naran", "Office lunch", "Flatmates F-10", "Cricket Sundays", "Family dinners", "Uni gang", "Hunza 2026", "Cousins"];
const groups: G[] = GROUP_NAMES.map((name, i) => ({
  id: uid(1000 + i),
  name,
  invite_code: Math.floor(rand() * 0xffffffff).toString(16).toUpperCase().padStart(8, "0"),
  created_at: ago(68 - i * 6, 12),
  created_by: profiles[[0, 1, 6, 2, 10, 0, 12, 6, 14][i]].id,
}));

// Memberships: everyone except the last 5 people (they never joined a group)
const members: M[] = [];
const joinable = profiles.slice(0, profiles.length - 5);
groups.forEach((g, gi) => {
  const size = 4 + Math.floor(rand() * 5);
  const set = new Set<string>([g.created_by]);
  while (set.size < size) set.add(pick(joinable).id);
  [...set].forEach((user_id, k) =>
    members.push({
      group_id: g.id,
      user_id,
      role: user_id === g.created_by ? "admin" : "member",
      joined_at: new Date(new Date(g.created_at).getTime() + k * 3600_000 * (1 + gi)).toISOString(),
      removed_at: null,
    }),
  );
});
// Make sure every joinable person is in at least one group
for (const p of joinable) {
  if (!members.some((m) => m.user_id === p.id)) {
    const g = pick(groups);
    members.push({ group_id: g.id, user_id: p.id, role: "member", joined_at: ago(10, 200), removed_at: null });
  }
}
members.push({ ...members[3], removed_at: ago(9) }); // one removed membership for realism
members[members.length - 1].user_id = profiles[30].id;

const TITLES: Record<Category, string[]> = {
  food: ["Chai & paratha", "Biryani night", "Pizza Friday", "Karahi at Monal", "Burgers", "BBQ tikka", "Lunch at office"],
  groceries: ["Weekly groceries", "Imtiaz run", "Milk & bread", "Fruit & veg"],
  travel: ["Fuel to Naran", "Careem rides", "Bus tickets", "Hotel in Hunza", "Jeep hire"],
  fun: ["Cinema tickets", "Bowling", "Cricket kit", "PS5 night"],
  bills: ["Electricity bill", "Internet", "Gas bill", "Water dispenser"],
  shopping: ["Kitchen stuff", "Cleaning supplies", "Room decor"],
  rent: ["Monthly rent"],
  other: ["Gift for Ahmed", "Misc", "Laundry"],
};
const CAT_WEIGHTS: [Category, number][] = [
  ["food", 34], ["groceries", 18], ["travel", 14], ["bills", 10], ["fun", 9], ["shopping", 6], ["rent", 4], ["other", 5],
];
const pickCat = () => {
  let r = rand() * 100;
  for (const [c, w] of CAT_WEIGHTS) if ((r -= w) <= 0) return c;
  return "other";
};
const AMOUNT: Record<Category, [number, number]> = {
  food: [400, 6000], groceries: [800, 9000], travel: [1500, 25000], bills: [2000, 14000], fun: [600, 8000],
  shopping: [500, 7000], rent: [30000, 60000], other: [200, 4000],
};

const expenses: E[] = [];
for (let i = 0; i < 640; i++) {
  const g = pick(groups);
  const gm = members.filter((m) => m.group_id === g.id && !m.removed_at);
  const daysAgo = Math.min(Math.floor(Math.pow(rand(), 1.35) * 88), Math.floor((NOW - new Date(g.created_at).getTime()) / DAY));
  // Busier in the evenings and at weekends (Pakistan time)
  const d = new Date(NOW - daysAgo * DAY);
  const hourPk = rand() < 0.7 ? 18 + Math.floor(rand() * 6) : 9 + Math.floor(rand() * 9);
  d.setUTCHours((hourPk - 5 + 24) % 24, Math.floor(rand() * 60));
  if (d.getTime() > NOW) d.setTime(NOW - Math.floor(rand() * 3600_000));
  const cat = pickCat();
  const [lo, hi] = AMOUNT[cat];
  const amount = Math.round((lo + rand() * (hi - lo)) / 10) * 1000; // paisa, whole tens of rupees
  const people = gm.slice(0, Math.max(2, Math.ceil(gm.length * (0.5 + rand() * 0.5))));
  const each = Math.floor(amount / 100 / people.length) * 100; // whole rupees, like the app
  const splits = people.map((m, k) => ({ user_id: m.user_id, share: each + (k === 0 ? amount - each * people.length : 0) }));
  const payer = pick(people).user_id;
  expenses.push({
    id: uid(10_000 + i),
    group_id: g.id,
    title: pick(TITLES[cat]),
    description: rand() < 0.2 ? "Split between everyone who came." : null,
    category: cat,
    amount,
    paid_by: payer,
    created_by: rand() < 0.8 ? payer : pick(people).user_id,
    spent_at: d.toISOString(),
    created_at: d.toISOString(),
    splits,
  });
}

const settlements: S[] = [];
for (let i = 0; i < 110; i++) {
  const g = pick(groups);
  const gm = members.filter((m) => m.group_id === g.id && !m.removed_at);
  const from = pick(gm).user_id;
  let to = pick(gm).user_id;
  if (to === from) to = gm.find((m) => m.user_id !== from)!.user_id;
  const r = rand();
  const status: SettlementStatus = i < 7 ? "pending" : r < 0.93 ? "confirmed" : "rejected";
  const created = i < 7 ? ago(i < 3 ? 8 + i * 2 : i, 10) : ago(Math.floor(rand() * 80), 20);
  settlements.push({
    id: uid(20_000 + i),
    group_id: g.id,
    from_user: from,
    to_user: to,
    amount: Math.round((500 + rand() * 6000) / 10) * 1000,
    status,
    note: rand() < 0.3 ? "JazzCash" : null,
    created_at: created,
    responded_at: status === "pending" ? null : new Date(new Date(created).getTime() + rand() * DAY).toISOString(),
    created_by: from,
  });
}

const reminders: N[] = Array.from({ length: 24 }, (_, i) => {
  const s = pick(settlements);
  return { id: uid(30_000 + i), user_id: s.from_user, actor_id: s.to_user, type: "reminder", amount: s.amount, group_id: s.group_id, created_at: ago(Math.floor(rand() * 40), 20) };
});

const FEATURES: [string, string, Priority, string, FeedbackStatus][] = [
  ["Dark charts on Home", "Home", "nice", "A small chart of how much I spent this month on the home screen would be great.", "new"],
  ["Pay with JazzCash", "Settle", "must", "Let me open JazzCash or Easypaisa straight from the Settle screen with the amount filled in.", "new"],
  ["Split by items on the bill", "Expenses", "important", "When we eat out, everyone orders different things. Let me split by the items on the receipt.", "seen"],
  ["Monthly report PDF", "Groups", "important", "A monthly PDF of the group's expenses we can share on WhatsApp.", "planned"],
  ["Recurring expenses", "Expenses", "must", "Rent and internet are the same every month. Please let me set them to repeat.", "planned"],
  ["Urdu language", "Something new", "nice", "Full Urdu version of the app for my parents.", "seen"],
  ["Reminder on WhatsApp", "Notifications", "important", "Send the payment reminder as a WhatsApp message too.", "new"],
  ["Receipt photos", "Expenses", "important", "Attach a photo of the bill.", "done"],
  ["Group chat", "Groups", "nice", "Small comments under each expense.", "seen"],
  ["Export to Excel", "Groups", "nice", "Download all expenses as a sheet.", "done"],
  ["Budget limits", "Home", "important", "Warn me when the group crosses Rs 50,000 this month.", "new"],
  ["Widgets", "Something new", "nice", "Phone home-screen widget with my balance.", "new"],
];
const FEEDBACK: [number, string, string, FeedbackStatus][] = [
  [5, "Design", "Love the colours and the logo. Feels like a real app!", "new"],
  [5, "Easy to use", "Settling up took 2 minutes instead of an hour. Thank you!", "new"],
  [4, "Speed", "Fast on my phone, sometimes slow on hostel wifi.", "seen"],
  [3, "Something broke", "The remind button showed an error once, worked on the second try.", "new"],
  [5, "Easy to use", "My whole family uses it now.", "seen"],
  [4, "Design", "Dark mode is beautiful.", "done"],
  [2, "Something broke", "Could not join a group with the link on iPhone the first time.", "done"],
  [5, "Other", "Best app for hostel life.", "new"],
];
const UAS = [
  "Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36",
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
];
const memberOf = (u: string) => members.find((m) => m.user_id === u && !m.removed_at)?.group_id;
const feedback: F[] = [
  ...FEATURES.map(([title, topic, priority, message, status], i): F => {
    const user = joinable[(i * 5 + 3) % joinable.length].id;
    return {
      id: uid(40_000 + i), kind: "feature", title, topic, priority, rating: null, message, status,
      meta: { group_id: memberOf(user), path: "/settings", installed: i % 3 !== 0, screen: i % 2 ? "390x844" : "412x915", user_agent: UAS[i % 3] },
      admin_note: status === "planned" ? "Doing this in December." : null,
      created_at: ago(i * 3 + 1, 20), updated_at: status === "new" ? null : ago(i), user_id: user,
    };
  }),
  ...FEEDBACK.map(([rating, topic, message, status], i): F => {
    const user = joinable[(i * 7 + 2) % joinable.length].id;
    return {
      id: uid(41_000 + i), kind: "feedback", title: null, topic, priority: null, rating, message, status,
      meta: { group_id: memberOf(user), path: "/settings", installed: i % 2 === 0, screen: "390x844", user_agent: UAS[(i + 1) % 3] },
      admin_note: null, created_at: ago(i * 4 + 1, 20), updated_at: null, user_id: user,
    };
  }),
];

const admins: { user_id: string; role: "owner" | "admin"; added_by: string | null; created_at: string }[] = [
  { user_id: DEMO_ADMIN.id, role: "owner", added_by: null, created_at: ago(60) },
];
const audit: A[] = [];
const activityDays = new Set<string>();
const dayKey = (iso: string) => new Date(new Date(iso).getTime() + 5 * 3600_000).toISOString().slice(0, 10);
for (const e of expenses) activityDays.add(`${e.created_by}|${dayKey(e.created_at)}`);
for (const p of profiles) for (let d = 0; d < 30; d++) if (rand() < (p.id.endsWith("1") ? 0.6 : 0.08)) activityDays.add(`${p.id}|${dayKey(ago(d))}`);

let nextId = 90_000;
function log(action: AuditAction, target: string | null, reason: string | null, details: Record<string, unknown> = {}, at?: string) {
  audit.unshift({ id: uid(nextId++), admin_id: DEMO_ADMIN.id, action, target_user: target, reason, details, created_at: at ?? new Date().toISOString() });
}

// A little history: one running block, one timed block that ends soon, one deleted account
{
  const hamza = profiles[4];
  hamza.blocked_at = ago(6);
  hamza.blocked_until = new Date(NOW + 2 * DAY).toISOString();
  log("block", hamza.id, "Spamming reminders to the whole group", { until: hamza.blocked_until }, hamza.blocked_at);
  const kashif = profiles[24];
  kashif.blocked_at = ago(3);
  log("block", kashif.id, "Adding fake expenses", { until: null }, kashif.blocked_at);
  const gone = profiles[33];
  log("delete", gone.id, "Asked to remove their account", { previous_name: gone.full_name, groups: 1 }, ago(12));
  gone.full_name = "Deleted user";
  gone.email = null;
  gone.deleted_at = ago(12);
  gone.blocked_at = ago(12);
  for (const m of members) if (m.user_id === gone.id && !m.removed_at) m.removed_at = ago(12);
  log("announcement", null, null, { title: "New: receipt photos!", body: "Attach a photo of the bill to any expense.", sent: 40 }, ago(15));
  log("feedback_status", feedback[7].user_id, null, { from: "planned", to: "done", title: feedback[7].title, notified: true }, ago(14));
}

/* ---------------- helpers ---------------- */

const byId = new Map(profiles.map((p) => [p.id, p]));
const groupById = new Map(groups.map((g) => [g.id, g]));
const who = (id: string | null | undefined): Who | null => {
  const p = id ? byId.get(id) : undefined;
  return p ? { id: p.id, full_name: p.full_name, avatar_url: p.avatar_url, deleted: !!p.deleted_at } : null;
};
const gref = (id: string) => ({ id, name: groupById.get(id)?.name ?? "Group" });
const isBlocked = (p: P) => !!p.deleted_at || (!!p.blocked_at && (!p.blocked_until || new Date(p.blocked_until).getTime() > Date.now()));
const activeGroups = (u: string) => members.filter((m) => m.user_id === u && !m.removed_at).length;
const statusOf = (p: P) => userStatus({ ...p, groups: activeGroups(p.id) });

function net(u: string, g?: string) {
  let n = 0;
  for (const e of expenses) {
    if (g && e.group_id !== g) continue;
    if (e.paid_by === u) n += e.amount;
    for (const s of e.splits) if (s.user_id === u) n -= s.share;
  }
  for (const s of settlements) {
    if (s.status !== "confirmed" || (g && s.group_id !== g)) continue;
    if (s.from_user === u) n += s.amount;
    if (s.to_user === u) n -= s.amount;
  }
  return n;
}

function userRow(p: P): UserRow {
  const lastBlock = audit.find((a) => a.action === "block" && a.target_user === p.id);
  return {
    ...p,
    provider: "google",
    status: statusOf(p),
    block_reason: p.blocked_at ? (lastBlock?.reason ?? null) : null,
    groups: activeGroups(p.id),
    expenses: expenses.filter((e) => e.created_by === p.id).length,
    paid: expenses.filter((e) => e.paid_by === p.id).reduce((a, e) => a + e.amount, 0),
    net: net(p.id),
    is_admin: admins.some((a) => a.user_id === p.id),
    admin_role: admins.find((a) => a.user_id === p.id)?.role ?? null,
  };
}

const expenseRow = (e: E): ExpenseRow => ({
  id: e.id, title: e.title, description: e.description, category: e.category, amount: e.amount, spent_at: e.spent_at,
  created_at: e.created_at, split_type: "equal", group: gref(e.group_id), paid_by: who(e.paid_by), created_by: who(e.created_by),
  people: e.splits.length,
});
const settlementRow = (s: S): SettlementRow => ({
  id: s.id, amount: s.amount, status: s.status, note: s.note, created_at: s.created_at, responded_at: s.responded_at,
  group: gref(s.group_id), from: who(s.from_user), to: who(s.to_user), created_by: who(s.created_by),
});

function groupRow(g: G): GroupRow {
  const ms = members.filter((m) => m.group_id === g.id);
  const ex = expenses.filter((e) => e.group_id === g.id);
  const st = settlements.filter((s) => s.group_id === g.id);
  const pend = st.filter((s) => s.status === "pending");
  const admin = ms.find((m) => m.role === "admin" && !m.removed_at);
  const times = [g.created_at, ...ex.map((e) => e.created_at), ...st.map((s) => s.created_at), ...ms.map((m) => m.joined_at)];
  return {
    id: g.id, name: g.name, invite_code: g.invite_code, created_at: g.created_at, creator: who(g.created_by), admin: who(admin?.user_id),
    members_active: ms.filter((m) => !m.removed_at).length, members_removed: ms.filter((m) => m.removed_at).length,
    expenses: ex.length, tracked: ex.reduce((a, e) => a + e.amount, 0), pending_count: pend.length,
    pending_amount: pend.reduce((a, s) => a + s.amount, 0),
    open_amount: ms.reduce((a, m) => a + Math.max(net(m.user_id, g.id), 0), 0),
    last_activity: times.sort().at(-1)!,
  };
}

const inRange = (iso: string, from: Date, to: Date) => {
  const t = new Date(iso).getTime();
  return t >= from.getTime() && t < to.getTime();
};

/* ---------------- reads ---------------- */

export function demoOverview(from: Date, to: Date): Overview {
  const span = to.getTime() - from.getTime();
  const prevFrom = new Date(from.getTime() - span);
  const today = dayKey(new Date().toISOString());
  const dayStart = (k: string) => new Date(`${k}T00:00:00+05:00`);
  const activeBetween = (a: string, b: string) =>
    new Set([...activityDays].filter((x) => { const d = x.split("|")[1]; return d >= a && d <= b; }).map((x) => x.split("|")[0])).size;
  const shift = (k: string, d: number) => dayKey(new Date(dayStart(k).getTime() + d * DAY + 3600_000).toISOString());

  const days: string[] = [];
  for (let k = dayKey(from.toISOString()); k <= dayKey(to.toISOString()); k = shift(k, 1)) days.push(k);
  const inDay = (iso: string, k: string) => dayKey(iso) === k;
  const fb = (kind: "feature" | "feedback") => feedback.filter((f) => f.kind === kind);

  const cats = new Map<Category, number>();
  for (const e of expenses) if (inRange(e.spent_at, from, to)) cats.set(e.category, (cats.get(e.category) ?? 0) + e.amount);

  const pkNow = new Date(Date.now() + 5 * 3600_000);
  const monday = new Date(Date.UTC(pkNow.getUTCFullYear(), pkNow.getUTCMonth(), pkNow.getUTCDate() - ((pkNow.getUTCDay() + 6) % 7)));
  const weekly = Array.from({ length: 12 }, (_, i) => {
    const w = new Date(monday.getTime() - (11 - i) * 7 * DAY);
    const a = w.toISOString().slice(0, 10);
    const b = new Date(w.getTime() + 7 * DAY).toISOString().slice(0, 10);
    return {
      week_start: a,
      spent: expenses.filter((e) => dayKey(e.spent_at) >= a && dayKey(e.spent_at) < b).reduce((x, e) => x + e.amount, 0),
      paid_back: settlements
        .filter((s) => s.status === "confirmed" && dayKey(s.responded_at ?? s.created_at) >= a && dayKey(s.responded_at ?? s.created_at) < b)
        .reduce((x, s) => x + s.amount, 0),
    };
  });

  const heatMap = new Map<string, number>();
  for (const e of expenses) {
    if (!inRange(e.created_at, from, to)) continue;
    const pk = new Date(new Date(e.created_at).getTime() + 5 * 3600_000);
    const key = `${((pk.getUTCDay() + 6) % 7) + 1}|${Math.floor(pk.getUTCHours() / 3)}`;
    heatMap.set(key, (heatMap.get(key) ?? 0) + 1);
  }

  const pending = settlements.filter((s) => s.status === "pending");
  const stale = pending.filter((s) => new Date(s.created_at).getTime() < Date.now() - 7 * DAY);
  const ratings = fb("feedback").map((f) => f.rating!);
  return {
    kpis: {
      users: profiles.filter((p) => !p.deleted_at).length,
      users_before: profiles.filter((p) => new Date(p.created_at) < from).length,
      users_new: profiles.filter((p) => inRange(p.created_at, from, to)).length,
      users_prev_new: profiles.filter((p) => inRange(p.created_at, prevFrom, from)).length,
      active_7d: activeBetween(shift(today, -6), today),
      active_prev_7d: activeBetween(shift(today, -13), shift(today, -7)),
      groups: groups.length,
      groups_before: groups.filter((g) => new Date(g.created_at) < from).length,
      groups_new: groups.filter((g) => inRange(g.created_at, from, to)).length,
      money_tracked: expenses.filter((e) => inRange(e.spent_at, from, to)).reduce((a, e) => a + e.amount, 0),
      money_prev: expenses.filter((e) => inRange(e.spent_at, prevFrom, from)).reduce((a, e) => a + e.amount, 0),
      expenses: expenses.filter((e) => inRange(e.created_at, from, to)).length,
      expenses_prev: expenses.filter((e) => inRange(e.created_at, prevFrom, from)).length,
      pending_count: pending.length,
      pending_amount: pending.reduce((a, s) => a + s.amount, 0),
      open_requests: fb("feature").filter((f) => f.status !== "done").length,
      new_requests: fb("feature").filter((f) => f.status === "new").length,
      new_feedback: fb("feedback").filter((f) => f.status === "new").length,
      avg_rating: ratings.length ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10 : null,
    },
    daily: days.map((k) => ({
      day: k,
      active: activeBetween(k, k),
      signups: profiles.filter((p) => inDay(p.created_at, k)).length,
      expenses: expenses.filter((e) => inDay(e.created_at, k)).length,
      money: expenses.filter((e) => inDay(e.spent_at, k)).reduce((a, e) => a + e.amount, 0),
      groups: groups.filter((g) => inDay(g.created_at, k)).length,
      pending: pending.filter((s) => inDay(s.created_at, k)).length,
    })),
    categories: [...cats].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount),
    weekly,
    heat: [...heatMap].map(([k, count]) => ({ dow: +k.split("|")[0], block: +k.split("|")[1], count })),
    attention: {
      blocked: profiles.filter((p) => !p.deleted_at && isBlocked(p)).length,
      blocks_ending_soon: profiles.filter((p) => !p.deleted_at && p.blocked_until && new Date(p.blocked_until).getTime() - Date.now() < 3 * DAY && new Date(p.blocked_until).getTime() > Date.now()).length,
      stale_pending: stale.length,
      stale_pending_amount: stale.reduce((a, s) => a + s.amount, 0),
      no_group: profiles.filter((p) => statusOf(p) === "no_group").length,
      new_feedback: fb("feedback").filter((f) => f.status === "new").length,
      new_requests: fb("feature").filter((f) => f.status === "new").length,
    },
    newest: profiles
      .filter((p) => !p.deleted_at)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 5)
      .map((p) => ({
        id: p.id, full_name: p.full_name, avatar_url: p.avatar_url, created_at: p.created_at, status: statusOf(p),
        group_name: (() => { const m = members.filter((x) => x.user_id === p.id).sort((a, b) => a.joined_at.localeCompare(b.joined_at))[0]; return m ? groupById.get(m.group_id)!.name : null; })(),
        created_group: groups.some((g) => g.created_by === p.id),
      })),
    top_groups: groups.map(groupRow).sort((a, b) => b.tracked - a.tracked).slice(0, 5),
  };
}

export function demoUsers(q: { search?: string; status?: UserFilter; sort?: UserSort; limit: number; offset: number }): UsersPage {
  const s = q.search?.trim().toLowerCase();
  const base = profiles.filter((p) => !s || p.full_name.toLowerCase().includes(s) || (p.email ?? "").includes(s)).map(userRow);
  const st = q.status ?? "all";
  const filtered = base.filter((u) => st === "all" || u.status === st);
  const seen = (u: UserRow) => u.last_seen_at ?? u.last_sign_in_at ?? "";
  const sorters: Record<UserSort, (a: UserRow, b: UserRow) => number> = {
    last_seen: (a, b) => seen(b).localeCompare(seen(a)),
    joined: (a, b) => b.created_at.localeCompare(a.created_at),
    name: (a, b) => a.full_name.localeCompare(b.full_name),
    paid: (a, b) => b.paid - a.paid,
    expenses: (a, b) => b.expenses - a.expenses,
  };
  filtered.sort(sorters[q.sort ?? "last_seen"]);
  const count = (x: string) => base.filter((u) => u.status === x).length;
  return {
    total: filtered.length,
    counts: { all: base.length, active: count("active"), blocked: count("blocked"), deleted: count("deleted"), no_group: count("no_group") },
    rows: filtered.slice(q.offset, q.offset + q.limit),
  };
}

export function demoUserDetail(id: string): UserDetail | null {
  const p = byId.get(id);
  if (!p) return null;
  return {
    profile: userRow(p),
    stats: {
      settlements: settlements.filter((s) => s.from_user === id || s.to_user === id).length,
      reminders_sent: reminders.filter((r) => r.actor_id === id).length,
      active_days_30: [...activityDays].filter((x) => x.startsWith(id + "|") && x.split("|")[1] > dayKey(ago(30))).length,
    },
    groups: members
      .filter((m) => m.user_id === id)
      .map((m) => ({
        id: m.group_id, name: groupById.get(m.group_id)!.name, role: m.role, joined_at: m.joined_at, removed_at: m.removed_at,
        members: members.filter((x) => x.group_id === m.group_id && !x.removed_at).length, net: net(id, m.group_id),
      })),
    expenses: expenses
      .filter((e) => e.paid_by === id || e.created_by === id || e.splits.some((s) => s.user_id === id))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 20)
      .map(expenseRow),
    settlements: settlements
      .filter((s) => s.from_user === id || s.to_user === id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 20)
      .map(settlementRow),
    feedback: feedback
      .filter((f) => f.user_id === id)
      .map(({ id: fid, kind, title, message, rating, priority, status, created_at }) => ({ id: fid, kind, title, message, rating, priority, status, created_at })),
    history: audit.filter((a) => a.target_user === id).map((a) => ({ ...a, admin: who(a.admin_id) })),
  };
}

export const demoGroups = (): GroupRow[] => groups.map(groupRow).sort((a, b) => b.last_activity.localeCompare(a.last_activity));

export function demoGroupDetail(id: string): GroupDetail | null {
  const g = groupById.get(id);
  if (!g) return null;
  return {
    group: groupRow(g),
    members: members
      .filter((m) => m.group_id === id)
      .sort((a, b) => (a.removed_at ? 1 : 0) - (b.removed_at ? 1 : 0) || a.joined_at.localeCompare(b.joined_at))
      .map((m) => ({ user: who(m.user_id)!, role: m.role, joined_at: m.joined_at, removed_at: m.removed_at, status: statusOf(byId.get(m.user_id)!), net: net(m.user_id, id) })),
    expenses: expenses.filter((e) => e.group_id === id).sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 100).map(expenseRow),
    settlements: settlements.filter((s) => s.group_id === id).sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 100).map(settlementRow),
  };
}

export function demoMoney(q: {
  kind: "expenses" | "payments"; group?: string; category?: Category; status?: SettlementStatus; from?: Date; to?: Date; limit: number; offset: number;
}): MoneyPage<ExpenseRow> | MoneyPage<SettlementRow> {
  const ok = (iso: string) => (!q.from || new Date(iso) >= q.from) && (!q.to || new Date(iso) < q.to);
  if (q.kind === "payments") {
    const f = settlements
      .filter((s) => (!q.group || s.group_id === q.group) && (!q.status || s.status === q.status) && ok(s.created_at))
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    return { total: f.length, sum: f.reduce((a, s) => a + s.amount, 0), rows: f.slice(q.offset, q.offset + q.limit).map(settlementRow) };
  }
  const f = expenses
    .filter((e) => (!q.group || e.group_id === q.group) && (!q.category || e.category === q.category) && ok(e.spent_at))
    .sort((a, b) => b.spent_at.localeCompare(a.spent_at));
  return { total: f.length, sum: f.reduce((a, e) => a + e.amount, 0), rows: f.slice(q.offset, q.offset + q.limit).map(expenseRow) };
}

export function demoActivity(limit: number): ActivityEvent[] {
  const ev: ActivityEvent[] = [
    ...expenses.map((e): ActivityEvent => ({ kind: "expense", at: e.created_at, actor: who(e.created_by), target: null, group: gref(e.group_id), title: e.title, amount: e.amount, rating: null, ref: e.id })),
    ...settlements.map((s): ActivityEvent => ({ kind: `payment_${s.status}`, at: s.responded_at ?? s.created_at, actor: who(s.from_user), target: who(s.to_user), group: gref(s.group_id), title: s.note, amount: s.amount, rating: null, ref: s.id })),
    ...members.map((m): ActivityEvent => ({ kind: "joined", at: m.joined_at, actor: who(m.user_id), target: null, group: gref(m.group_id), title: null, amount: null, rating: null, ref: m.group_id })),
    ...profiles.map((p): ActivityEvent => ({ kind: "signup", at: p.created_at, actor: who(p.id), target: null, group: null, title: null, amount: null, rating: null, ref: p.id })),
    ...feedback.map((f): ActivityEvent => ({ kind: f.kind, at: f.created_at, actor: who(f.user_id), target: null, group: null, title: f.title ?? f.message.slice(0, 80), amount: null, rating: f.rating, ref: f.id })),
    ...reminders.map((r): ActivityEvent => ({ kind: "reminder", at: r.created_at, actor: who(r.actor_id), target: who(r.user_id), group: r.group_id ? gref(r.group_id) : null, title: null, amount: r.amount, rating: null, ref: r.id })),
  ];
  return ev.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
}

export function demoFeedback(kind: "feature" | "feedback"): FeedbackItem[] {
  return feedback
    .filter((f) => f.kind === kind)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map(({ user_id, ...f }) => ({
      ...f,
      requester: who(user_id),
      requester_email: byId.get(user_id)?.email ?? null,
      group: f.meta.group_id ? gref(f.meta.group_id) : null,
    }));
}

export function demoAudit(action: AuditAction | null, limit: number, offset: number): { total: number; rows: AuditRow[] } {
  const f = audit.filter((a) => !action || a.action === action);
  return { total: f.length, rows: f.slice(offset, offset + limit).map((a) => ({ ...a, admin: who(a.admin_id), target: who(a.target_user) })) };
}

export const demoAdmins = (): AdminRow[] =>
  admins.map((a) => ({ user: who(a.user_id)!, email: byId.get(a.user_id)?.email ?? null, role: a.role, added_by: who(a.added_by), created_at: a.created_at }));

export const demoNavCounts = () => ({
  new_requests: feedback.filter((f) => f.kind === "feature" && f.status === "new").length,
  new_feedback: feedback.filter((f) => f.kind === "feedback" && f.status === "new").length,
});

export function demoSearch(q: string) {
  const s = q.trim().toLowerCase();
  return {
    users: profiles.filter((p) => p.full_name.toLowerCase().includes(s) || (p.email ?? "").includes(s)).slice(0, 6).map((p) => ({ ...who(p.id)!, email: p.email, status: statusOf(p) })),
    groups: groups.filter((g) => g.name.toLowerCase().includes(s)).slice(0, 4).map((g) => ({ id: g.id, name: g.name, members: members.filter((m) => m.group_id === g.id && !m.removed_at).length })),
  };
}

/* ---------------- writes ---------------- */

function assertTarget(adminId: string, userId: string) {
  if (adminId === userId) throw new Error("You can't do this to your own account.");
  if (!byId.has(userId)) throw new Error("That person doesn't exist.");
  if (admins.some((a) => a.user_id === userId)) throw new Error("You can't block or delete another admin.");
}

export function demoBlock(adminId: string, userId: string, until: Date | null, reason: string | null) {
  assertTarget(adminId, userId);
  const p = byId.get(userId)!;
  if (p.deleted_at) throw new Error("This account was already deleted.");
  p.blocked_at = new Date().toISOString();
  p.blocked_until = until?.toISOString() ?? null;
  log("block", userId, reason, { until: p.blocked_until });
}

export function demoUnblock(userId: string) {
  const p = byId.get(userId);
  if (!p?.blocked_at || p.deleted_at) throw new Error("This person is not blocked.");
  p.blocked_at = null;
  p.blocked_until = null;
  log("unblock", userId, null);
}

export function demoDelete(adminId: string, userId: string, reason: string | null) {
  assertTarget(adminId, userId);
  const p = byId.get(userId)!;
  if (p.deleted_at) throw new Error("This account was already deleted.");
  const prev = p.full_name;
  let n = 0;
  for (const m of members) if (m.user_id === userId && !m.removed_at) { m.removed_at = new Date().toISOString(); m.role = "member"; n++; }
  Object.assign(p, { full_name: "Deleted user", email: null, avatar_url: null, deleted_at: new Date().toISOString(), blocked_at: p.blocked_at ?? new Date().toISOString(), blocked_until: null });
  log("delete", userId, reason, { previous_name: prev, groups: n });
}

export function demoAnnounce(title: string, body: string | null, userId: string | null) {
  const sent = profiles.filter((p) => !p.deleted_at && (!userId || p.id === userId)).length;
  if (userId && !sent) throw new Error("That person can't get messages.");
  log(userId ? "message" : "announcement", userId, null, { title, body, sent });
  return sent;
}

export function demoSetFeedbackStatus(id: string, status: FeedbackStatus, note: string | null, notify: boolean) {
  const f = feedback.find((x) => x.id === id);
  if (!f) throw new Error("Not found.");
  const from = f.status;
  f.status = status;
  if (note !== null) f.admin_note = note.trim() || null;
  f.updated_at = new Date().toISOString();
  const notified = notify && f.kind === "feature" && (status === "planned" || status === "done");
  if ((from !== status && (status === "planned" || status === "done")) || notified) {
    log("feedback_status", f.user_id, null, { from, to: status, title: f.title, notified });
  }
}

export function demoAddAdmin(email: string) {
  const p = profiles.find((x) => x.email?.toLowerCase() === email.trim().toLowerCase() && !x.deleted_at);
  if (!p) throw new Error("No one with that email has signed in to Hisaab Barabar yet.");
  if (admins.some((a) => a.user_id === p.id)) throw new Error("This person is already an admin.");
  admins.push({ user_id: p.id, role: "admin", added_by: DEMO_ADMIN.id, created_at: new Date().toISOString() });
  log("admin_add", p.id, null);
}

export function demoRemoveAdmin(adminId: string, userId: string) {
  if (adminId === userId) throw new Error("You can't remove yourself.");
  const i = admins.findIndex((a) => a.user_id === userId && a.role === "admin");
  if (i < 0) throw new Error("Only admins (not owners) can be removed.");
  admins.splice(i, 1);
  log("admin_remove", userId, null);
}
