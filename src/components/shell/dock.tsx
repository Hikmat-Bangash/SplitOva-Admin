"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PiDotsThreeCircleFill, PiDotsThreeCircleLight } from "react-icons/pi";
import { cn } from "@/components/ui/cn";
import { useUi } from "@/store/ui";
import { DOCK, isActive, NAV, type NavCounts } from "./nav-items";
import { PendingIcon } from "./link-pending";

export function Dock({ counts }: { counts: NavCounts }) {
  const pathname = usePathname();
  const setMoreOpen = useUi((s) => s.setMoreOpen);
  const items = DOCK.map((href) => NAV.find((n) => n.href === href)!);
  const moreActive = !items.some((n) => isActive(pathname, n.href));
  return (
    <nav className="glass fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 flex h-[64px] items-center justify-around rounded-[24px] border border-line shadow-card lg:hidden">
      {items.map((n) => {
        const on = isActive(pathname, n.href);
        const Icon = on ? n.IconOn : n.Icon;
        const badge = n.badge ? counts[n.badge] : 0;
        return (
          <Link
            key={n.href}
            href={n.href}
            className={cn("relative flex w-16 flex-col items-center gap-0.5 text-[10px] font-bold", on ? "text-acc" : "text-mut")}
          >
            <PendingIcon Icon={Icon} size={22} />
            {n.short ?? n.label}
            {badge > 0 && (
              <span className="absolute -top-1 left-[38px] rounded-full bg-[#f59e0b] px-1.5 text-[9px] font-extrabold text-stone-900">
                {badge}
              </span>
            )}
          </Link>
        );
      })}
      <button
        onClick={() => setMoreOpen(true)}
        className={cn("flex w-16 flex-col items-center gap-0.5 text-[10px] font-bold", moreActive ? "text-acc" : "text-mut")}
      >
        {moreActive ? <PiDotsThreeCircleFill size={22} /> : <PiDotsThreeCircleLight size={22} />}
        More
      </button>
    </nav>
  );
}
