"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { cn } from "@/components/ui/cn";
import { RANGES, type RangeKey } from "@/lib/range";
import { useUi } from "@/store/ui";
import { Spinner } from "@/components/ui/spinner";

/** 7 days / 30 days / 90 days / All. Lives in the URL; Zustand remembers the last choice. */
export function RangePicker({ value, variant = "seg" }: { value: RangeKey; variant?: "seg" | "chips" }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const remembered = useUi((s) => s.range);
  const setRange = useUi((s) => s.setRange);
  const [pending, start] = useTransition();
  const [target, setTarget] = useState<RangeKey | null>(null);

  const navigate = (r: RangeKey) => {
    const next = new URLSearchParams(params);
    next.set("range", r);
    start(() => router.replace(`${pathname}?${next}`, { scroll: false }));
  };
  const go = (r: RangeKey) => {
    setTarget(r);
    setRange(r);
    navigate(r);
  };

  // First visit without ?range → use the remembered one.
  useEffect(() => {
    if (!params.get("range") && remembered !== value) navigate(remembered);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role="tablist"
      aria-busy={pending}
      className={cn(
        "inline-flex gap-1",
        variant === "seg" && "rounded-xl bg-chip p-1",

      )}
    >
      {RANGES.map((r) => {
        const on = r.key === value;
        return (
          <button
            key={r.key}
            role="tab"
            aria-selected={on}
            onClick={() => go(r.key)}
            className={cn(
              "whitespace-nowrap text-[12px] font-bold transition",
              variant === "seg"
                ? cn("rounded-[9px] px-3 py-1.5", on ? "bg-card text-tx shadow-soft" : "text-mut hover:text-tx")
                : cn("rounded-full px-3.5 py-1.5", on ? "bg-acc text-btntx" : "bg-chip text-mut"),
            )}
          >
            <span className="inline-flex items-center gap-1.5">
              {pending && target === r.key && <Spinner size={12} />}
              {r.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
