import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import {
  PiArrowUpRightBold,
  PiCaretRightBold,
  PiChatCenteredDotsFill,
  PiClockCountdownFill,
  PiCoinsFill,
  PiHourglassMediumFill,
  PiLightbulbFilamentFill,
  PiLightningFill,
  PiProhibitFill,
  PiReceiptFill,
  PiUserCircleDashedFill,
  PiUsersFourFill,
  PiUsersThreeFill,
  PiWarningBold,
} from "react-icons/pi";
import { CategoryBars } from "@/components/charts/category-bars";
import { GrowthChart } from "@/components/charts/growth-chart";
import { Heatmap } from "@/components/charts/heatmap";
import { Sparkline } from "@/components/charts/sparkline";
import { WeeklyChart, WeeklyLegend } from "@/components/charts/weekly-chart";
import { LiveActivity, LiveDot } from "@/components/overview/live-activity";
import { RangePicker } from "@/components/overview/range-picker";
import { PageBody } from "@/components/shell/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardHeader } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { StatusPill } from "@/components/ui/pill";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getActivity, getOverview } from "@/lib/data/queries";
import { fullDate, pctChange, plural, rs, rsCompact, shortDate } from "@/lib/format";
import { isRangeKey, RANGES, type RangeKey } from "@/lib/range";
import type { Overview } from "@/lib/types";
import { BrandName } from "@/components/shell/brand";

export const metadata: Metadata = { title: "Overview" };

function greeting(now = new Date()) {
  const h = (now.getUTCHours() + 5) % 24; // Pakistan time
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function cumulative(start: number, steps: number[]) {
  let n = start;
  return steps.map((s) => (n += s));
}

export default async function OverviewPage({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const range: RangeKey = isRangeKey(sp.range) ? sp.range : "30d";
  const [admin, data, activity] = await Promise.all([requireAdmin(), getOverview(range), getActivity(12)]);
  const k = data.kpis;
  const rangeLabel = RANGES.find((r) => r.key === range)!.label.toLowerCase();
  const tail = data.daily.slice(-14);
  const first = admin.name.split(" ")[0];
  const moneyDelta = range === "all" ? null : pctChange(Number(k.money_tracked), Number(k.money_prev));
  const activePct = k.users ? Math.round((k.active_7d / k.users) * 100) : 0;
  const perDay = data.daily.length ? Math.round(k.expenses / data.daily.length) : 0;

  const tiles: Tile[] = [
    {
      Icon: PiUsersThreeFill,
      label: "Total people",
      value: k.users.toLocaleString("en-IN"),
      delta: { tone: "up", text: range === "all" ? "since launch" : `+${k.users_new} in ${rangeLabel}` },
      spark: cumulative(k.users_before, data.daily.map((d) => d.signups)).slice(-14),
      href: "/users",
    },
    {
      Icon: PiLightningFill,
      label: "Active this week",
      value: k.active_7d.toLocaleString("en-IN"),
      delta: { tone: "up", text: `${activePct}% of people` },
      spark: tail.map((d) => d.active),
    },
    {
      Icon: PiUsersFourFill,
      label: "Groups",
      value: k.groups.toLocaleString("en-IN"),
      delta: { tone: k.groups_new ? "up" : "flat", text: k.groups_new ? `+${k.groups_new} new` : "no new groups" },
      spark: cumulative(k.groups_before, data.daily.map((d) => d.groups)).slice(-14),
      href: "/groups",
    },
    {
      Icon: PiCoinsFill,
      label: "Money tracked",
      value: rsCompact(Number(k.money_tracked)),
      title: rs(Number(k.money_tracked)),
      delta:
        moneyDelta === null
          ? { tone: "flat", text: range === "all" ? "since launch" : "nothing before" }
          : { tone: moneyDelta >= 0 ? "up" : "warn", text: `${moneyDelta >= 0 ? "+" : ""}${moneyDelta}% vs before` },
      spark: tail.map((d) => Number(d.money)),
      href: "/money",
    },
    {
      Icon: PiReceiptFill,
      label: "Expenses added",
      value: k.expenses.toLocaleString("en-IN"),
      delta: { tone: "flat", text: `${perDay} a day on average` },
      spark: tail.map((d) => d.expenses),
      href: "/money",
    },
    {
      Icon: PiHourglassMediumFill,
      label: "Waiting payments",
      value: k.pending_count.toLocaleString("en-IN"),
      delta: { tone: k.pending_count ? "warn" : "flat", text: k.pending_count ? `${rs(Number(k.pending_amount))} open` : "all confirmed" },
      spark: tail.map((d) => d.pending),
      warn: true,
      href: "/money?tab=payments&status=pending",
    },
  ];

  return (
    <>
      {/* ---------- Phone hero ---------- */}
      <header className="bg-side px-4 pb-16 pt-[max(1rem,env(safe-area-inset-top))] lg:hidden">
        <div className="flex items-center justify-between pt-1">
          <span className="text-[15px] font-extrabold">
            <BrandName suffix="Admin" />
          </span>
          <Avatar user={{ id: admin.id, full_name: admin.name, avatar_url: admin.avatar }} size={32} />
        </div>
        <p className="mt-4 text-[12.5px] opacity-75">
          {greeting()}, {first}
        </p>
        <p className="text-[32px] font-extrabold leading-tight tracking-tight">{plural(k.users, "person", "people")}</p>
        <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold">
          <PiArrowUpRightBold size={11} /> +{k.users_new} joined in {rangeLabel}
        </span>
      </header>

      <PageBody className="pt-0 lg:pt-0">
        {/* Floating stats (phones) */}
        <div className="relative z-10 -mt-12 grid grid-cols-2 gap-2 rounded-[22px] bg-card p-3 shadow-card lg:hidden">
          <MiniStat Icon={PiLightningFill} label="Active · 7 days" value={String(k.active_7d)} />
          <MiniStat Icon={PiUsersFourFill} label="Groups" value={String(k.groups)} />
          <MiniStat Icon={PiCoinsFill} label="Money tracked" value={rsCompact(Number(k.money_tracked))} />
          <MiniStat Icon={PiHourglassMediumFill} label="Waiting" value={rs(Number(k.pending_amount))} warn />
        </div>

        {/* Desktop title row */}
        <div className="mb-5 hidden items-end gap-4 lg:flex">
          <div className="flex-1">
            <h1 className="text-[24px] font-extrabold tracking-tight">
              {greeting()}, {first}
            </h1>
            <p className="mt-0.5 flex items-center gap-2 text-[13px] text-mut">
              {fullDate(new Date())} · <LiveDot />
            </p>
          </div>
          <RangePicker value={range} />
        </div>
        <div className="mt-4 overflow-x-auto pb-1 lg:hidden">
          <RangePicker value={range} variant="chips" />
        </div>

        <div className="mb-3.5 hidden grid-cols-3 gap-3 lg:grid xl:grid-cols-6">
          {tiles.map((t) => (
            <KpiTile key={t.label} {...t} />
          ))}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3.5 lg:mt-0 xl:grid-cols-[1.75fr_1fr]">
          <Card>
            <GrowthChart daily={data.daily} />
          </Card>
          <Card>
            <CardHeader
              title="Where the money goes"
              sub={`Spending by category · ${rangeLabel}`}
              right={<MoreLink href="/money">Details</MoreLink>}
            />
            <CategoryBars data={data.categories} />
          </Card>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-3.5 lg:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr]">
          <Card>
            <CardHeader title="Money per week" sub="Spent vs paid back between friends · last 12 weeks" right={<WeeklyLegend />} />
            <WeeklyChart weekly={data.weekly} />
          </Card>
          <Card>
            <CardHeader title="Busiest times" sub={`When people add expenses · ${rangeLabel}`} />
            <Heatmap data={data.heat} />
          </Card>
          <Card className="lg:col-span-2 xl:col-span-1">
            <CardHeader title="Needs your attention" sub="Things worth a look today" />
            <Attention a={data.attention} avgRating={k.avg_rating} />
          </Card>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-3.5 lg:grid-cols-2 xl:grid-cols-[1fr_1fr_1.1fr]">
          <Card>
            <CardHeader title="Newest people" sub="Latest sign-ups" right={<MoreLink href="/users?sort=joined">All users</MoreLink>} />
            <Newest rows={data.newest} />
          </Card>
          <Card>
            <CardHeader title="Top groups" sub="By money tracked" right={<MoreLink href="/groups">All groups</MoreLink>} />
            <TopGroups rows={data.top_groups} />
          </Card>
          <Card className="lg:col-span-2 xl:col-span-1">
            <CardHeader title="Live activity" sub="Everything happening right now" right={<LiveDot />} />
            <LiveActivity initial={activity} />
          </Card>
        </div>
      </PageBody>
    </>
  );
}

/* ---------------- pieces ---------------- */

type Tile = {
  Icon: IconType;
  label: string;
  value: string;
  title?: string;
  delta: { tone: "up" | "warn" | "flat"; text: string };
  spark: number[];
  warn?: boolean;
  href?: string;
};

function KpiTile({ Icon, label, value, title, delta, spark, warn, href }: Tile) {
  const body = (
    <Card className="h-full p-3.5 transition hover:border-acc/30 sm:p-4">
      <div className="flex items-center gap-2 text-[11.5px] font-semibold text-mut">
        <span className={cn("grid h-7 w-7 place-items-center rounded-lg", warn ? "bg-warnbg text-warn" : "bg-sel text-acc")}>
          <Icon size={15} />
        </span>
        {label}
      </div>
      <div className="mt-2.5 text-[22px] font-extrabold tracking-tight tabular" title={title}>
        {value}
      </div>
      <span
        className={cn(
          "mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-bold",
          delta.tone === "up" && "bg-okbg text-pos",
          delta.tone === "warn" && "bg-warnbg text-warn",
          delta.tone === "flat" && "bg-chip text-mut",
        )}
      >
        {delta.tone === "up" && <PiArrowUpRightBold size={10} />}
        {delta.tone === "warn" && <PiWarningBold size={10} />}
        {delta.text}
      </span>
      <Sparkline values={spark} className="mt-2" />
    </Card>
  );
  return href ? (
    <Link href={href} className="block">
      {body}
    </Link>
  ) : (
    body
  );
}

function MiniStat({ Icon, label, value, warn }: { Icon: IconType; label: string; value: string; warn?: boolean }) {
  return (
    <div className="rounded-2xl bg-soft px-3 py-2.5">
      <div className="flex items-center gap-1 text-[10.5px] font-bold text-mut">
        <Icon size={11} /> {label}
      </div>
      <div className={cn("mt-0.5 truncate text-[16px] font-extrabold tracking-tight tabular", warn && "text-warn")}>{value}</div>
    </div>
  );
}

function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="flex items-center gap-1 text-[12px] font-bold text-acc">
      {children}
      <PiCaretRightBold size={11} />
    </Link>
  );
}

function Attention({ a, avgRating }: { a: Overview["attention"]; avgRating: number | null }) {
  const items: { Icon: IconType; tone: string; title: string; sub: string; href: string; show: boolean }[] = [
    {
      Icon: PiProhibitFill,
      tone: "bg-negbg text-neg",
      title: `${plural(a.blocked, "person", "people")} blocked`,
      sub: a.blocks_ending_soon ? `${plural(a.blocks_ending_soon, "block")} ending in 3 days` : "No blocks ending soon",
      href: "/users?status=blocked",
      show: a.blocked > 0,
    },
    {
      Icon: PiClockCountdownFill,
      tone: "bg-warnbg text-warn",
      title: `${plural(a.stale_pending, "payment")} waiting 7+ days`,
      sub: `${rs(Number(a.stale_pending_amount))} nobody has confirmed yet`,
      href: "/money?tab=payments&status=pending",
      show: a.stale_pending > 0,
    },
    {
      Icon: PiUserCircleDashedFill,
      tone: "bg-sel text-acc",
      title: `${plural(a.no_group, "person", "people")} never joined a group`,
      sub: "They signed up but got stuck",
      href: "/users?status=no_group",
      show: a.no_group > 0,
    },
    {
      Icon: PiLightbulbFilamentFill,
      tone: "bg-warnbg text-warn",
      title: `${plural(a.new_requests, "new feature request")}`,
      sub: "Ideas from people using the app",
      href: "/requests",
      show: a.new_requests > 0,
    },
    {
      Icon: PiChatCenteredDotsFill,
      tone: "bg-sel text-acc",
      title: `${plural(a.new_feedback, "new feedback message")}`,
      sub: avgRating ? `Average rating ${avgRating} ★` : "Read what people think",
      href: "/feedback",
      show: a.new_feedback > 0,
    },
  ];
  const shown = items.filter((i) => i.show);
  if (!shown.length) return <p className="py-8 text-center text-[12.5px] text-mut">All clear · nothing needs you right now.</p>;
  return (
    <ul className="space-y-2">
      {shown.map((i) => (
        <li key={i.href}>
          <Link href={i.href} className="flex items-center gap-3 rounded-2xl bg-soft p-2.5 transition hover:bg-sel">
            <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", i.tone)}>
              <i.Icon size={17} />
            </span>
            <span className="min-w-0 flex-1">
              <b className="block text-[12.5px] font-bold">{i.title}</b>
              <span className="block truncate text-[11px] text-mut">{i.sub}</span>
            </span>
            <PiCaretRightBold size={13} className="text-mut" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Newest({ rows }: { rows: Overview["newest"] }) {
  if (!rows.length) return <p className="py-8 text-center text-[12.5px] text-mut">No one has signed up yet.</p>;
  return (
    <ul className="divide-y divide-line">
      {rows.map((u) => (
        <li key={u.id}>
          <Link href={`/users/${u.id}`} className="flex items-center gap-3 py-2.5">
            <Avatar user={{ id: u.id, full_name: u.full_name, avatar_url: u.avatar_url }} size={34} />
            <span className="min-w-0 flex-1">
              <b className="block truncate text-[12.5px] font-bold">{u.full_name}</b>
              <span className="block truncate text-[11px] text-mut">
                {shortDate(u.created_at)} ·{" "}
                {u.group_name ? `${u.created_group ? "created" : "joined"} ${u.group_name}` : "no group yet"}
              </span>
            </span>
            <StatusPill status={u.status} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function TopGroups({ rows }: { rows: Overview["top_groups"] }) {
  if (!rows.length) return <p className="py-8 text-center text-[12.5px] text-mut">No groups yet.</p>;
  return (
    <ul className="divide-y divide-line">
      {rows.map((g) => (
        <li key={g.id}>
          <Link href={`/groups/${g.id}`} className="flex items-center gap-3 py-2.5">
            <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-xl bg-sel text-acc">
              <PiUsersFourFill size={17} />
            </span>
            <span className="min-w-0 flex-1">
              <b className="block truncate text-[12.5px] font-bold">{g.name}</b>
              <span className="block text-[11px] text-mut">
                {plural(g.members_active, "person", "people")} · {plural(g.expenses, "expense")}
              </span>
            </span>
            <span className="text-right text-[12px] font-bold tabular">
              {rs(Number(g.tracked))}
              <span className="block text-[10.5px] font-medium text-mut">tracked</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
