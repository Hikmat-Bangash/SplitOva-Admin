import type { Metadata } from "next";
import { PiReceiptFill } from "react-icons/pi";
import { MoneyFilters } from "@/components/money/money-filters";
import { ExpenseLine, SettlementLine } from "@/components/money/rows";
import { PageBody, PageHeader } from "@/components/shell/page-header";
import { Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { Pager } from "@/components/ui/pager";
import { CATEGORIES } from "@/lib/categories";
import { getExpenses, getGroups, getPayments, PAGE_SIZE, type MoneyQuery } from "@/lib/data/queries";
import { plural, rs } from "@/lib/format";
import { isRangeKey } from "@/lib/range";
import type { Category, SettlementStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Money" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const UUID = /^[0-9a-f-]{36}$/i;

export default async function MoneyPage({ searchParams }: PageProps<"/money">) {
  const sp = await searchParams;
  const tab = one(sp.tab) === "payments" ? "payments" : "expenses";
  const group = one(sp.group);
  const category = one(sp.category);
  const status = one(sp.status);
  const range = one(sp.range);
  const q: MoneyQuery = {
    group: group && UUID.test(group) ? group : undefined,
    category: CATEGORIES.some((c) => c.key === category) ? (category as Category) : undefined,
    status: ["pending", "confirmed", "rejected"].includes(status ?? "") ? (status as SettlementStatus) : undefined,
    range: isRangeKey(range) ? range : undefined,
    page: Math.max(1, Number(one(sp.page)) || 1),
  };

  const [groups, data] = await Promise.all([getGroups(), tab === "payments" ? getPayments(q) : getExpenses(q)]);
  const href = (p: number) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (typeof v === "string" && k !== "page") u.set(k, v);
    u.set("page", String(p));
    return `/money?${u}`;
  };

  return (
    <>
      <PageHeader
        title="Money"
        sub="Every expense and payment across the app · view only"
        hero={
          <div className="mt-4 flex gap-2">
            <div className="flex-1 rounded-2xl bg-white/12 px-3 py-2">
              <div className="text-[10.5px] font-bold opacity-75">{tab === "payments" ? "Payments" : "Expenses"}</div>
              <div className="text-[15px] font-extrabold">{data.total.toLocaleString("en-IN")}</div>
            </div>
            <div className="flex-[1.4] rounded-2xl bg-white/12 px-3 py-2">
              <div className="text-[10.5px] font-bold opacity-75">Total</div>
              <div className="truncate text-[15px] font-extrabold">{rs(Number(data.sum))}</div>
            </div>
          </div>
        }
      />
      <PageBody>
        <MoneyFilters groups={groups.map((g) => ({ id: g.id, name: g.name }))} />
        <Card className="mt-3.5">
          <div className="mb-1 hidden items-baseline justify-between lg:flex">
            <b className="text-[14px] font-extrabold">
              {plural(data.total, tab === "payments" ? "payment" : "expense")}
            </b>
            <span className="text-[13px] font-bold text-mut">
              Total <span className="text-tx">{rs(Number(data.sum))}</span>
            </span>
          </div>
          {data.rows.length === 0 ? (
            <Empty icon={PiReceiptFill} title="Nothing here" body="Try another group, category or time range." />
          ) : (
            <ul className="divide-y divide-line">
              {tab === "payments"
                ? (data.rows as Parameters<typeof SettlementLine>[0]["s"][]).map((s) => <SettlementLine key={s.id} s={s} />)
                : (data.rows as Parameters<typeof ExpenseLine>[0]["e"][]).map((e) => <ExpenseLine key={e.id} e={e} />)}
            </ul>
          )}
        </Card>
        <Pager page={q.page ?? 1} pageSize={PAGE_SIZE} total={data.total} href={href} />
      </PageBody>
    </>
  );
}
