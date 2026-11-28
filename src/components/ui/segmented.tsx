"use client";

import { cn } from "./cn";

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  className,
  size = "md",
}: {
  value: T;
  options: { value: T; label: string; count?: number }[];
  onChange: (v: T) => void;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <div role="tablist" className={cn("inline-flex gap-0.5 rounded-xl bg-chip p-1", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex items-center gap-1.5 whitespace-nowrap rounded-[9px] font-bold transition",
            size === "sm" ? "px-2.5 py-1 text-[11.5px]" : "px-3 py-1.5 text-[12.5px]",
            o.value === value ? "bg-card text-tx shadow-soft" : "text-mut hover:text-tx",
          )}
        >
          {o.label}
          {o.count !== undefined && (
            <span className="rounded-full bg-[rgba(127,127,127,.16)] px-1.5 text-[10px]">{o.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}
