import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import {
  PiArrowLeftBold,
  PiChatCenteredDotsFill,
  PiGoogleLogoBold,
  PiLightbulbFilamentFill,
  PiReceiptFill,
  PiShieldCheckFill,
  PiUsersFourFill,
} from "react-icons/pi";
import { Balance, ExpenseLine, SettlementLine } from "@/components/money/rows";
import { PageBody } from "@/components/shell/page-header";
import { ProfileActions } from "@/components/users/user-actions";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardHeader } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { Pill, StatusPill } from "@/components/ui/pill";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getUserDetail } from "@/lib/data/queries";
import { dateTime, fullDate, plural, rs, shortDate, timeAgo } from "@/lib/format";
import type { AuditRow, UserDetail } from "@/lib/types";

export const metadata: Metadata = { title: "Person" };

export default async function UserPage({ params }: PageProps<"/users/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [admin, d] = await Promise.all([requireAdmin(), getUserDetail(id)]);
  if (!d) notFound();
  const u = d.profile;
  const deleted = !!u.deleted_at;

  const back = (
    <Link
      href="/users"
      aria-label="Back to users"
      className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/15 lg:border lg:border-line lg:bg-card"
    >
      <PiArrowLeftBold size={16} />
    </Link>
  );

  return (
    <>
      {/* Phone hero */}
      <header className="bg-side px-4 pb-7 pt-[max(1rem,env(safe-area-inset-top))] text-center lg:hidden">
        <div className="flex">{back}</div>
        <Hero d={d} />
      </header>

      <PageBody>
        <div className="mb-5 hidden items-center gap-3 lg:flex">
          {back}
          <span className="text-[13px] font-semibold text-mut">Users</span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[340px_1fr] lg:items-start">
          {/* Left column */}
          <div className="space-y-3.5 lg:sticky lg:top-20">
            <Card className="bg-side hidden border-0 text-center lg:block">
              <Hero d={d} />
            </Card>
            <Card>
              <CardHeader title="Account" />
              <dl className="divide-y divide-line text-[12.5px]">
                <Row k="Signed in with">
                  <span className="inline-flex items-center gap-1 capitalize">
                    <PiGoogleLogoBold size={13} /> {u.provider}
                  </span>
                </Row>
                <Row k="Joined">{fullDate(u.created_at)}</Row>
                <Row k="Last sign-in">{u.last_sign_in_at ? dateTime(u.last_sign_in_at) : "—"}</Row>
                <Row k="Last seen">{deleted ? "—" : timeAgo(u.last_seen_at ?? u.last_sign_in_at)}</Row>
                <Row k="Active days (30)">{d.stats.active_days_30}</Row>
                <Row k="Reminders sent">{d.stats.reminders_sent}</Row>
              </dl>
            </Card>
            <ProfileActions user={u} meId={admin.id} />
          </div>

          {/* Right column */}
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <Stat label="Groups" value={String(u.groups)} />
              <Stat label="Expenses added" value={u.expenses.toLocaleString("en-IN")} />
              <Stat label="Has paid" value={rs(Number(u.paid))} />
              <Stat label="Right now" value={<Balance net={Number(u.net)} />} />
            </div>

            <Card>
              <CardHeader title="Groups" sub="Balance in each group" />
              {d.groups.length === 0 ? (
                <Empty icon={PiUsersFourFill} title="Not in any group" body="They signed up but never joined or created a group." className="py-6" />
              ) : (
                <ul className="divide-y divide-line">
                  {d.groups.map((g) => (
                    <li key={g.id}>
                      <Link href={`/groups/${g.id}`} className="flex items-center gap-3 py-2.5">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sel text-acc">
                          <PiUsersFourFill size={17} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5">
                            <b className="truncate text-[12.5px] font-bold">{g.name}</b>
                            {g.role === "admin" && <Pill tone="info">Group admin</Pill>}
                            {g.removed_at && <Pill tone="gray">Removed</Pill>}
                          </span>
                          <span className="block text-[11px] text-mut">
                            {plural(g.members, "person", "people")} · joined {shortDate(g.joined_at)}
                          </span>
                        </span>
                        <Balance net={Number(g.net)} className="text-[12px] font-bold" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-2">
              <Card>
                <CardHeader title="Recent expenses" sub="Paid, added or shared" />
                {d.expenses.length ? (
                  <ul className="divide-y divide-line">
                    {d.expenses.slice(0, 8).map((e) => (
                      <ExpenseLine key={e.id} e={e} />
                    ))}
                  </ul>
                ) : (
                  <Empty icon={PiReceiptFill} title="No expenses yet" className="py-6" />
                )}
              </Card>
              <Card>
                <CardHeader title="Payments" sub={`${d.stats.settlements} in total`} />
                {d.settlements.length ? (
                  <ul className="divide-y divide-line">
                    {d.settlements.slice(0, 8).map((s) => (
                      <SettlementLine key={s.id} s={s} />
                    ))}
                  </ul>
                ) : (
                  <Empty icon={PiReceiptFill} title="No payments yet" className="py-6" />
                )}
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-2">
              <Card>
                <CardHeader title="Ideas & feedback" sub="What they sent from Settings" />
                {d.feedback.length ? (
                  <ul className="divide-y divide-line">
                    {d.feedback.map((f) => (
                      <li key={f.id}>
                        <Link href={f.kind === "feature" ? `/requests?open=${f.id}` : `/feedback?open=${f.id}`} className="flex gap-3 py-2.5">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-warnbg text-warn">
                            {f.kind === "feature" ? <PiLightbulbFilamentFill size={15} /> : <PiChatCenteredDotsFill size={15} />}
                          </span>
                          <span className="min-w-0">
                            <b className="block truncate text-[12.5px] font-bold">
                              {f.kind === "feature" ? f.title : `${"★".repeat(f.rating ?? 0)} feedback`}
                            </b>
                            <span className="line-clamp-1 text-[11px] text-mut">{f.message}</span>
                          </span>
                          <span className="ml-auto shrink-0 text-[10.5px] capitalize text-mut">{f.status}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty icon={PiLightbulbFilamentFill} title="Nothing sent yet" className="py-6" />
                )}
              </Card>
              <Card>
                <CardHeader title="Admin history" sub="Blocks, messages and changes" />
                <History rows={d.history} />
              </Card>
            </div>
          </div>
        </div>
      </PageBody>
    </>
  );
}

function Hero({ d }: { d: UserDetail }) {
  const u = d.profile;
  return (
    <div className="text-hdtx">
      <Avatar user={{ ...u, deleted: !!u.deleted_at }} size={84} className="mx-auto ring-4 ring-white/25" />
      <h1 className="mt-3 text-[20px] font-extrabold tracking-tight">{u.full_name}</h1>
      <p className="break-all text-[12.5px] opacity-75">{u.email ?? "Email removed"}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-1.5">
        <StatusPill status={u.status} className="bg-white/20 text-white" />
        {u.is_admin && <Pill className="bg-white/20 text-white">{u.admin_role === "owner" ? "Owner" : "Admin"}</Pill>}
      </div>
    </div>
  );
}

function Row({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <dt className="font-semibold text-mut">{k}</dt>
      <dd className="text-right font-bold">{children}</dd>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <Card className="p-3.5 sm:p-4">
      <div className="text-[11px] font-bold text-mut">{label}</div>
      <div className="mt-1 text-[16px] font-extrabold tracking-tight tabular">{value}</div>
    </Card>
  );
}

const ACTION_LABEL: Record<AuditRow["action"], string> = {
  block: "Blocked",
  unblock: "Unblocked",
  delete: "Account deleted",
  message: "Message sent",
  announcement: "Announcement",
  feedback_status: "Request updated",
  admin_add: "Made an admin",
  admin_remove: "Removed as admin",
};

function History({ rows }: { rows: AuditRow[] }) {
  if (!rows.length) return <Empty icon={PiShieldCheckFill} title="No admin actions" body="Blocks and messages will show up here." className="py-6" />;
  return (
    <ul className="divide-y divide-line">
      {rows.map((r) => (
        <li key={r.id} className="py-2.5">
          <div className="flex items-center justify-between gap-2">
            <b className="text-[12.5px] font-bold">{ACTION_LABEL[r.action]}</b>
            <span className="text-[10.5px] text-mut">{dateTime(r.created_at)}</span>
          </div>
          <p className="text-[11.5px] text-mut">
            by {r.admin?.full_name ?? "an admin"}
            {r.action === "block" && (r.details.until ? ` · until ${fullDate(String(r.details.until))}` : " · until unblocked")}
            {r.reason && ` · “${r.reason}”`}
            {r.action === "message" && r.details.title ? ` · “${String(r.details.title)}”` : ""}
          </p>
        </li>
      ))}
    </ul>
  );
}
