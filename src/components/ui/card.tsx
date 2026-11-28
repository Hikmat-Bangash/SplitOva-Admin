import type { ReactNode } from "react";
import { cn } from "./cn";

export function Card({ children, className, as: Tag = "div" }: { children: ReactNode; className?: string; as?: "div" | "section" }) {
  return <Tag className={cn("rounded-[20px] border border-line bg-card p-4 shadow-soft sm:p-5", className)}>{children}</Tag>;
}

export function CardHeader({ title, sub, right }: { title: ReactNode; sub?: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-3 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="text-[14px] font-extrabold tracking-tight">{title}</h3>
        {sub && <p className="mt-0.5 text-[11.5px] font-medium text-mut">{sub}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}
