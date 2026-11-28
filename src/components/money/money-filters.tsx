"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Segmented } from "@/components/ui/segmented";
import { CATEGORIES } from "@/lib/categories";
import { RANGES } from "@/lib/range";
import { Spinner } from "@/components/ui/spinner";

export function MoneyFilters({ groups }: { groups: { id: string; name: string }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const tab = params.get("tab") === "payments" ? "payments" : "expenses";

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete("page");
    start(() => router.replace(`${pathname}?${next}`, { scroll: false }));
  };
  const select = "h-9 rounded-xl border border-line bg-card px-2.5 text-[12px] font-bold text-tx outline-none";

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <Segmented
          value={tab}
          onChange={(v) => set({ tab: v === "expenses" ? null : v, status: null, category: null })}
          options={[
            { value: "expenses", label: "Expenses" },
            { value: "payments", label: "Payments" },
          ]}
        />
        <div className="flex flex-1 flex-wrap items-center gap-2 lg:justify-end">
          {pending && (
            <span className="flex items-center gap-1.5 text-[12px] font-bold text-acc">
              <Spinner size={15} /> Loading…
            </span>
          )}
          <select aria-label="Group" className={select} value={params.get("group") ?? ""} onChange={(e) => set({ group: e.target.value || null })}>
            <option value="">All groups</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
          {tab === "expenses" ? (
            <select aria-label="Category" className={select} value={params.get("category") ?? ""} onChange={(e) => set({ category: e.target.value || null })}>
              <option value="">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          ) : (
            <select aria-label="Status" className={select} value={params.get("status") ?? ""} onChange={(e) => set({ status: e.target.value || null })}>
              <option value="">Any status</option>
              <option value="pending">Waiting</option>
              <option value="confirmed">Confirmed</option>
              <option value="rejected">Not received</option>
            </select>
          )}
          <select aria-label="Time" className={select} value={params.get("range") ?? "all"} onChange={(e) => set({ range: e.target.value === "all" ? null : e.target.value })}>
            {RANGES.map((r) => (
              <option key={r.key} value={r.key}>
                {r.key === "all" ? "Any time" : `Last ${r.label}`}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
