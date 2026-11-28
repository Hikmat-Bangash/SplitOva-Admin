import type { ReactNode } from "react";
import { cn } from "@/components/ui/cn";

/**
 * Phones: teal hero band (like the main app). Desktop: plain title row.
 * `hero` is extra content shown inside the band on phones (e.g. a big number or a search box).
 */
export function PageHeader({
  title,
  sub,
  actions,
  hero,
  back,
  className,
}: {
  title: ReactNode;
  sub?: ReactNode;
  actions?: ReactNode;
  hero?: ReactNode;
  back?: ReactNode;
  className?: string;
}) {
  return (
    <>
      <header className={cn("bg-side px-4 pb-5 pt-[max(1rem,env(safe-area-inset-top))] lg:hidden", !!hero && "pb-6", className)}>
        <div className="flex items-center gap-2 pt-1">
          {back}
          <h1 className="min-w-0 flex-1 truncate text-[19px] font-extrabold tracking-tight">{title}</h1>
          {actions && <div className="flex shrink-0 items-center gap-2 [&_button]:!border-white/15">{actions}</div>}
        </div>
        {sub && <p className="mt-0.5 text-[12px] opacity-75">{sub}</p>}
        {hero}
      </header>
      <div className="mb-5 hidden items-end gap-4 lg:flex">
        {back}
        <div className="min-w-0 flex-1">
          <h1 className="text-[24px] font-extrabold tracking-tight">{title}</h1>
          {sub && <p className="mt-0.5 text-[13px] text-mut">{sub}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
    </>
  );
}

/** Page body padding that matches the shell. */
export function PageBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("px-4 pt-4 lg:px-0 lg:pt-0", className)}>{children}</div>;
}
