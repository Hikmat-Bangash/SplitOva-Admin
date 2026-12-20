import type { NextRequest } from "next/server";
import { getUsers } from "@/lib/data/queries";
import { toCsv } from "@/lib/csv";
import { STATUS_LABEL } from "@/lib/status";
import type { UserFilter, UserSort } from "@/lib/types";

const FILTERS = ["all", "active", "blocked", "deleted", "no_group"];
const SORTS = ["last_seen", "joined", "name", "paid", "expenses"];

/** CSV of every user matching the current Users filters. getUsers() checks the admin first. */
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const status = FILTERS.includes(sp.get("status") ?? "") ? (sp.get("status") as UserFilter) : "all";
  const sort = SORTS.includes(sp.get("sort") ?? "") ? (sp.get("sort") as UserSort) : "last_seen";
  const data = await getUsers({ search: sp.get("q")?.slice(0, 80) || undefined, status, sort, page: 1, limit: 10_000 });

  const rows = data.rows.map((u) => ({
    name: u.full_name,
    email: u.email ?? "",
    status: STATUS_LABEL[u.status],
    groups: u.groups,
    expenses: u.expenses,
    paid_rs: Number(u.paid) / 100,
    balance_rs: Number(u.net) / 100,
    joined: u.created_at,
    last_seen: u.last_seen_at ?? u.last_sign_in_at ?? "",
    blocked_until: u.blocked_at ? (u.blocked_until ?? "until unblocked") : "",
    admin: u.is_admin ? "yes" : "",
  }));
  const csv = toCsv(rows, [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "status", label: "Status" },
    { key: "groups", label: "Groups" },
    { key: "expenses", label: "Expenses added" },
    { key: "paid_rs", label: "Has paid (Rs)" },
    { key: "balance_rs", label: "Balance (Rs, + will get)" },
    { key: "joined", label: "Joined" },
    { key: "last_seen", label: "Last seen" },
    { key: "blocked_until", label: "Blocked until" },
    { key: "admin", label: "Admin" },
  ]);
  const day = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="splitova-users-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
