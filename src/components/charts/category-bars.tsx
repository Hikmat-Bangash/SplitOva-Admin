import { category } from "@/lib/categories";
import { rs } from "@/lib/format";
import type { Overview } from "@/lib/types";

export function CategoryBars({ data }: { data: Overview["categories"] }) {
  const total = data.reduce((a, c) => a + Number(c.amount), 0);
  const max = Math.max(1, ...data.map((c) => Number(c.amount)));
  if (!data.length) return <p className="py-8 text-center text-[12.5px] text-mut">No spending in this period yet.</p>;
  return (
    <ul className="space-y-2.5">
      {data.map((c) => {
        const cat = category(c.category);
        const amount = Number(c.amount);
        return (
          <li key={c.category} title={`${cat.label}: ${rs(amount)}`} className="grid grid-cols-[100px_1fr_84px] items-center gap-3 text-[12px] font-semibold">
            <span className="flex items-center gap-2">
              <cat.Icon size={15} className="text-mut" />
              {cat.label}
            </span>
            <span className="h-2.5 overflow-hidden rounded-full bg-chip">
              <span className="block h-full rounded-full bg-c1" style={{ width: `${(amount / max) * 100}%` }} />
            </span>
            <span className="text-right tabular">
              <b className="font-bold">{rs(amount)}</b>
              <span className="block text-[10.5px] font-semibold text-mut">{total ? Math.round((amount / total) * 100) : 0}%</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
