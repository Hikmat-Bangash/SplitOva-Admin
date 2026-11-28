import type { Metadata } from "next";
import Link from "next/link";
import { PiClockBold, PiHourglassMediumFill, PiReceiptBold, PiUsersFourFill, PiUsersThreeBold } from "react-icons/pi";
import { PageBody, PageHeader } from "@/components/shell/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { Pill } from "@/components/ui/pill";
import { getGroups } from "@/lib/data/queries";
import { plural, rs, rsCompact, timeAgo } from "@/lib/format";

export const metadata: Metadata = { title: "Groups" };

export default async function GroupsPage() {
  const groups = await getGroups();
  const tracked = groups.reduce((a, g) => a + Number(g.tracked), 0);
  const open = groups.reduce((a, g) => a + Number(g.open_amount), 0);
  const pending = groups.reduce((a, g) => a + g.pending_count, 0);

  return (
    <>
      <PageHeader
        title="Groups"
        sub="Every group of friends using the app"
        hero={
          <div className="mt-4 grid grid-cols-3 gap-2">
            <HeroStat label="Groups" value={String(groups.length)} />
            <HeroStat label="Tracked" value={rsCompact(tracked)} />
            <HeroStat label="Not settled" value={rsCompact(open)} />
          </div>
        }
      />
      <PageBody>
        <div className="mb-4 hidden grid-cols-4 gap-3 lg:grid">
          <Summary label="Groups" value={String(groups.length)} />
          <Summary label="Money tracked" value={rs(tracked)} />
          <Summary label="Not settled yet" value={rs(open)} sub="What friends still owe each other" />
          <Summary label="Payments waiting" value={String(pending)} warn={pending > 0} />
        </div>

        {groups.length === 0 ? (
          <Card>
            <Empty icon={PiUsersFourFill} title="No groups yet" body="Groups show up here as soon as someone creates one." />
          </Card>
        ) : (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {groups.map((g) => (
              <li key={g.id}>
                <Link
                  href={`/groups/${g.id}`}
                  className="block h-full rounded-[20px] border border-line bg-card p-4 shadow-soft transition hover:-translate-y-0.5 hover:border-acc/30 hover:shadow-card"
                >
                  <div className="flex items-start gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sel text-acc">
                      <PiUsersFourFill size={22} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-[14.5px] font-extrabold tracking-tight">{g.name}</h3>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-mut">
                        <Avatar user={g.admin} size={16} /> {g.admin?.full_name ?? "No admin"} runs it
                      </div>
                    </div>
                    {g.pending_count > 0 && (
                      <Pill tone="warn">
                        <PiHourglassMediumFill size={11} /> {g.pending_count}
                      </Pill>
                    )}
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-soft px-3 py-2">
                      <div className="text-[10.5px] font-bold text-mut">Tracked</div>
                      <div className="text-[14px] font-extrabold tabular">{rs(Number(g.tracked))}</div>
                    </div>
                    <div className="rounded-xl bg-soft px-3 py-2">
                      <div className="text-[10.5px] font-bold text-mut">Not settled</div>
                      <div className="text-[14px] font-extrabold tabular">{Number(g.open_amount) ? rs(Number(g.open_amount)) : "All clear"}</div>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-semibold text-mut">
                    <span className="flex items-center gap-1">
                      <PiUsersThreeBold size={12} /> {plural(g.members_active, "person", "people")}
                      {g.members_removed > 0 && ` (+${g.members_removed} removed)`}
                    </span>
                    <span className="flex items-center gap-1">
                      <PiReceiptBold size={12} /> {plural(g.expenses, "expense")}
                    </span>
                    <span className="flex items-center gap-1">
                      <PiClockBold size={12} /> {timeAgo(g.last_activity)}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </PageBody>
    </>
  );
}

function HeroStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/12 px-3 py-2">
      <div className="text-[10.5px] font-bold opacity-75">{label}</div>
      <div className="truncate text-[15px] font-extrabold">{value}</div>
    </div>
  );
}

function Summary({ label, value, sub, warn }: { label: string; value: string; sub?: string; warn?: boolean }) {
  return (
    <Card className="p-4">
      <div className="text-[11.5px] font-bold text-mut">{label}</div>
      <div className={`mt-1 text-[20px] font-extrabold tracking-tight tabular ${warn ? "text-warn" : ""}`}>{value}</div>
      {sub && <div className="text-[11px] text-mut">{sub}</div>}
    </Card>
  );
}
