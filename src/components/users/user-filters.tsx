"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { PiMagnifyingGlassBold, PiSortDescendingBold, PiXBold } from "react-icons/pi";
import { cn } from "@/components/ui/cn";
import type { UserCounts, UserFilter, UserSort } from "@/lib/types";
import { Spinner } from "@/components/ui/spinner";

const STATUSES: { value: UserFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "blocked", label: "Blocked" },
  { value: "no_group", label: "No group" },
  { value: "deleted", label: "Deleted" },
];

const SORTS: { value: UserSort; label: string }[] = [
  { value: "last_seen", label: "Last seen" },
  { value: "joined", label: "Newest" },
  { value: "name", label: "Name A–Z" },
  { value: "paid", label: "Paid the most" },
  { value: "expenses", label: "Most expenses" },
];

function useParamSetter() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete("page");
    start(() => router.replace(`${pathname}?${next}`, { scroll: false }));
  };
  return { set, pending, params };
}

export function UserSearch({ initial, tone = "plain" }: { initial: string; tone?: "plain" | "hero" }) {
  const { set, pending } = useParamSetter();
  const [q, setQ] = useState(initial);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const change = (v: string) => {
    setQ(v);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => set({ q: v.trim() || null }), 280);
  };
  return (
    <label
      className={cn(
        "flex h-11 items-center gap-2 rounded-xl px-3 text-[13px]",
        tone === "hero" ? "mt-3 bg-white/15 text-hdtx" : "w-full border border-line bg-card sm:w-[300px]",
      )}
    >
      <PiMagnifyingGlassBold size={16} className={tone === "hero" ? "opacity-80" : "text-mut"} />
      <input
        value={q}
        onChange={(e) => change(e.target.value)}
        placeholder="Search name or email"
        className={cn("h-full flex-1 bg-transparent outline-none", tone === "hero" ? "placeholder:text-hdtx/70" : "placeholder:text-mut")}
      />
      {pending && <Spinner size={15} className="opacity-80" />}
      {q && (
        <button aria-label="Clear search" onClick={() => change("")}>
          <PiXBold size={13} />
        </button>
      )}
    </label>
  );
}

export function StatusChips({ value, counts }: { value: UserFilter; counts: UserCounts }) {
  const { set, pending } = useParamSetter();
  const [target, setTarget] = useState<UserFilter | null>(null);
  return (
    <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 no-scrollbar lg:mx-0 lg:px-0">
      {STATUSES.map((s) => {
        const on = s.value === value;
        return (
          <button
            key={s.value}
            onClick={() => {
              setTarget(s.value);
              set({ status: s.value === "all" ? null : s.value });
            }}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12px] font-bold transition",
              on ? "border-acc bg-acc text-btntx" : "border-line bg-card text-mut hover:text-tx",
            )}
          >
            {s.label}
            {pending && target === s.value ? (
              <Spinner size={13} />
            ) : (
              <span className={cn("rounded-full px-1.5 text-[10.5px]", on ? "bg-white/20" : "bg-chip")}>{counts[s.value]}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function SortSelect({ value }: { value: UserSort }) {
  const { set, pending } = useParamSetter();
  return (
    <label
      title="Sort"
      className="relative flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-line bg-card px-2.5 text-[12px] font-bold text-mut max-sm:w-9 max-sm:justify-center max-sm:px-0"
    >
      {pending ? <Spinner size={14} className="text-acc" /> : <PiSortDescendingBold size={14} />}
      <span className="sr-only">Sort by</span>
      <select
        value={value}
        onChange={(e) => set({ sort: e.target.value === "last_seen" ? null : e.target.value })}
        className="bg-transparent text-tx outline-none max-sm:absolute max-sm:inset-0 max-sm:opacity-0"
      >
        {SORTS.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
    </label>
  );
}
