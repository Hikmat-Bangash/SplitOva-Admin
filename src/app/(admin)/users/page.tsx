import type { Metadata } from "next";
import Link from "next/link";
import { PiClockBold, PiDownloadSimpleBold, PiUsersFourBold, PiUsersThreeFill } from "react-icons/pi";
import { Balance } from "@/components/money/rows";
import { PageBody, PageHeader } from "@/components/shell/page-header";
import { RowMenu } from "@/components/users/user-actions";
import { SortSelect, StatusChips, UserSearch } from "@/components/users/user-filters";
import { Avatar } from "@/components/ui/avatar";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { Empty } from "@/components/ui/empty";
import { Pager } from "@/components/ui/pager";
import { Pill, StatusPill } from "@/components/ui/pill";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getUsers, PAGE_SIZE } from "@/lib/data/queries";
import { plural, rs, shortDate, timeAgo } from "@/lib/format";
import type { UserFilter, UserRow, UserSort } from "@/lib/types";

export const metadata: Metadata = { title: "Users" };

const FILTERS = ["all", "active", "blocked", "deleted", "no_group"] as const;
const SORTS = ["last_seen", "joined", "name", "paid", "expenses"] as const;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function UsersPage({ searchParams }: PageProps<"/users">) {
  const sp = await searchParams;
  const q = (one(sp.q) ?? "").slice(0, 80);
  const status = (FILTERS as readonly string[]).includes(one(sp.status) ?? "") ? (one(sp.status) as UserFilter) : "all";
  const sort = (SORTS as readonly string[]).includes(one(sp.sort) ?? "") ? (one(sp.sort) as UserSort) : "last_seen";
  const page = Math.max(1, Number(one(sp.page)) || 1);

  const [admin, data] = await Promise.all([requireAdmin(), getUsers({ search: q || undefined, status, sort, page })]);

  const qs = (p: Record<string, string | number | undefined>) => {
    const u = new URLSearchParams();
    if (q) u.set("q", q);
    if (status !== "all") u.set("status", status);
    if (sort !== "last_seen") u.set("sort", sort);
    for (const [k, v] of Object.entries(p)) if (v !== undefined) u.set(k, String(v));
    return u.toString();
  };
  const exportHref = `/api/export/users?${qs({})}`;

  return (
    <>
      <PageHeader
        title="Users"
        sub="Everyone who has signed in to Hisaab Barabar"
        actions={
          <>
            <div className="hidden lg:block">
              <UserSearch initial={q} />
            </div>
            <a href={exportHref} className={buttonClass({ variant: "outline", size: "md", className: "max-lg:h-10 max-lg:w-10 max-lg:bg-white/15 max-lg:px-0 max-lg:text-hdtx max-lg:ring-0" })}>
              <PiDownloadSimpleBold size={16} />
              <span className="hidden lg:inline">Export CSV</span>
            </a>
          </>
        }
        hero={<UserSearch initial={q} tone="hero" />}
      />
      <PageBody>
        <div className="mb-3 flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <StatusChips value={status} counts={data.counts} />
          </div>
          <SortSelect value={sort} />
        </div>

        {data.rows.length === 0 ? (
          <Card>
            <Empty icon={PiUsersThreeFill} title="No one matches" body={q ? `Nothing found for “${q}”. Try another name or email.` : "No one in this list yet."} />
          </Card>
        ) : (
          <>
            {/* Desktop table */}
            <Card className="hidden overflow-visible p-0 sm:p-0 lg:block">
              <table className="w-full border-separate border-spacing-0 text-[12.5px]">
                <thead>
                  <tr className="text-left text-[10.5px] font-bold uppercase tracking-wider text-mut">
                    {["Person", "Status", "Groups", "Expenses", "Has paid", "Balance now", "Joined", "Last seen", ""].map((h, i) => (
                      <th
                        key={h || i}
                        className={cn(
                          "border-b border-line bg-soft px-3.5 py-3",
                          i === 0 && "rounded-tl-[20px] pl-5",
                          i === 8 && "rounded-tr-[20px] pr-5",
                          i >= 2 && i <= 5 && "text-right",
                        )}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((u, i) => (
                    <TableRow key={u.id} u={u} meId={admin.id} last={i === data.rows.length - 1} />
                  ))}
                </tbody>
              </table>
            </Card>

            {/* Phone cards */}
            <ul className="space-y-2 lg:hidden">
              {data.rows.map((u) => (
                <li key={u.id} className="flex items-center gap-3 rounded-[18px] border border-line bg-card p-3 shadow-soft">
                  <Link href={`/users/${u.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                    <Avatar user={{ ...u, deleted: !!u.deleted_at }} size={42} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <b className="truncate text-[13px] font-bold">{u.full_name}</b>
                        {u.is_admin && <Pill tone="info">Admin</Pill>}
                      </div>
                      <div className="truncate text-[11px] text-mut">{u.email ?? "—"}</div>
                      <div className="mt-1 flex gap-3 text-[10.5px] text-mut">
                        <span className="flex items-center gap-1">
                          <PiClockBold size={11} /> {timeAgo(u.last_seen_at ?? u.last_sign_in_at)}
                        </span>
                        <span className="flex items-center gap-1">
                          <PiUsersFourBold size={11} /> {plural(u.groups, "group")}
                        </span>
                      </div>
                    </div>
                    <StatusPill status={u.status} />
                  </Link>
                  <RowMenu user={u} meId={admin.id} />
                </li>
              ))}
            </ul>
          </>
        )}

        <Pager page={page} pageSize={PAGE_SIZE} total={data.total} href={(p) => `/users?${qs({ page: p })}`} />
      </PageBody>
    </>
  );
}

function TableRow({ u, meId, last }: { u: UserRow; meId: string; last: boolean }) {
  const td = cn("px-3.5 py-3 align-middle", !last && "border-b border-line");
  const deleted = !!u.deleted_at;
  return (
    <tr className={cn("transition hover:bg-soft", deleted && "opacity-60")}>
      <td className={cn(td, "pl-5")}>
        <Link href={`/users/${u.id}`} className="flex items-center gap-3">
          <Avatar user={{ ...u, deleted }} size={36} />
          <span className="min-w-0">
            <span className="flex items-center gap-1.5">
              <b className="truncate font-bold">{u.full_name}</b>
              {u.is_admin && <Pill tone="info">{u.admin_role === "owner" ? "Owner" : "Admin"}</Pill>}
            </span>
            <span className="block truncate text-[11px] text-mut">{u.email ?? "—"}</span>
          </span>
        </Link>
      </td>
      <td className={td}>
        <StatusPill status={u.status} />
      </td>
      <td className={cn(td, "text-right font-bold tabular")}>{u.groups}</td>
      <td className={cn(td, "text-right font-bold tabular")}>{u.expenses}</td>
      <td className={cn(td, "text-right font-bold tabular")}>{rs(Number(u.paid))}</td>
      <td className={cn(td, "text-right font-bold tabular")}>
        <Balance net={Number(u.net)} />
      </td>
      <td className={cn(td, "text-mut")}>{shortDate(u.created_at)}</td>
      <td className={cn(td, "text-mut")}>{deleted ? "—" : timeAgo(u.last_seen_at ?? u.last_sign_in_at)}</td>
      <td className={cn(td, "pr-5")}>
        <RowMenu user={u} meId={meId} />
      </td>
    </tr>
  );
}
