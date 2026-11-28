import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PiArrowLeftBold, PiReceiptFill } from "react-icons/pi";
import { Balance, ExpenseLine, SettlementLine } from "@/components/money/rows";
import { PageBody, PageHeader } from "@/components/shell/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardHeader } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { Pill, StatusPill } from "@/components/ui/pill";
import { getGroupDetail } from "@/lib/data/queries";
import { fullDate, plural, rs } from "@/lib/format";

export const metadata: Metadata = { title: "Group" };

export default async function GroupPage({ params }: PageProps<"/groups/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const d = await getGroupDetail(id);
  if (!d) notFound();
  const g = d.group;

  const back = (
    <Link href="/groups" aria-label="Back to groups" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/15 lg:border lg:border-line lg:bg-card">
      <PiArrowLeftBold size={16} />
    </Link>
  );
  const stats = [
    { label: "Tracked", value: rs(Number(g.tracked)) },
    { label: "Not settled", value: Number(g.open_amount) ? rs(Number(g.open_amount)) : "All clear" },
    { label: "Expenses", value: g.expenses.toLocaleString("en-IN") },
    { label: "Waiting payments", value: g.pending_count ? `${g.pending_count} · ${rs(Number(g.pending_amount))}` : "None" },
  ];

  return (
    <>
      <PageHeader
        back={back}
        title={g.name}
        sub={`Created ${fullDate(g.created_at)} by ${g.creator?.full_name ?? "someone"} · invite code ${g.invite_code}`}
      />
      <PageBody>
        <div className="mb-3.5 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {stats.map((s) => (
            <Card key={s.label} className="p-3.5 sm:p-4">
              <div className="text-[11px] font-bold text-mut">{s.label}</div>
              <div className="mt-1 truncate text-[16px] font-extrabold tracking-tight tabular">{s.value}</div>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-[1fr_1.3fr_1.1fr]">
          <Card>
            <CardHeader title="Members" sub={`${plural(g.members_active, "person", "people")} in the group${g.members_removed ? ` · ${g.members_removed} removed` : ""}`} />
            <ul className="divide-y divide-line">
              {d.members.map((m) => (
                <li key={m.user.id}>
                  <Link href={`/users/${m.user.id}`} className="flex items-center gap-3 py-2.5">
                    <Avatar user={m.user} size={34} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <b className="truncate text-[12.5px] font-bold">{m.user.full_name}</b>
                        {m.role === "admin" && <Pill tone="info">Admin</Pill>}
                        {m.removed_at && <Pill tone="gray">Removed</Pill>}
                      </span>
                      {m.status !== "active" && <StatusPill status={m.status} className="mt-0.5" />}
                    </span>
                    <Balance net={Number(m.net)} className="text-[12px] font-bold" />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardHeader title="Expenses" sub="Latest 100 · view only" />
            {d.expenses.length ? (
              <ul className="divide-y divide-line">
                {d.expenses.map((e) => (
                  <ExpenseLine key={e.id} e={e} showGroup={false} />
                ))}
              </ul>
            ) : (
              <Empty icon={PiReceiptFill} title="No expenses yet" className="py-6" />
            )}
          </Card>
          <Card>
            <CardHeader title="Payments" sub="Latest 100 · view only" />
            {d.settlements.length ? (
              <ul className="divide-y divide-line">
                {d.settlements.map((s) => (
                  <SettlementLine key={s.id} s={s} showGroup={false} />
                ))}
              </ul>
            ) : (
              <Empty icon={PiReceiptFill} title="No payments yet" className="py-6" />
            )}
          </Card>
        </div>
      </PageBody>
    </>
  );
}
