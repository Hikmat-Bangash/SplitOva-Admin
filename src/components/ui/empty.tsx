import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import { cn } from "./cn";

export function Empty({ icon: Icon, title, body, className }: { icon: IconType; title: string; body?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-10 text-center", className)}>
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-sel text-acc">
        <Icon size={26} />
      </span>
      <p className="mt-3 text-[14px] font-extrabold">{title}</p>
      {body && <p className="mt-1 max-w-xs text-[12px] leading-relaxed text-mut">{body}</p>}
    </div>
  );
}
