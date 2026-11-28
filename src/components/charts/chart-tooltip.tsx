import type { ReactNode } from "react";

/** Dark bubble used by every chart's hover. */
export function TooltipBox({ title, rows }: { title: ReactNode; rows: { label: string; value: ReactNode; color?: string }[] }) {
  return (
    <div className="rounded-xl bg-tx px-3 py-2 text-[11.5px] font-semibold text-bg shadow-card">
      <div className="mb-0.5 opacity-75">{title}</div>
      {rows.map((r) => (
        <div key={r.label} className="flex items-center gap-2">
          {r.color && <span className="h-2 w-2 rounded-sm" style={{ background: r.color }} />}
          <span className="opacity-80">{r.label}</span>
          <b className="ml-auto pl-3 font-extrabold">{r.value}</b>
        </div>
      ))}
    </div>
  );
}
