"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PiArrowSquareOutBold } from "react-icons/pi";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/components/ui/cn";
import { MAIN_APP_URL } from "@/lib/env";
import type { AdminUser } from "@/lib/auth/require-admin";
import { BrandMark, BrandName } from "./brand";
import { isActive, NAV, type NavCounts } from "./nav-items";
import { SignOutButton } from "@/components/ui/sign-out-button";
import { PendingIcon } from "./link-pending";

const SECTIONS = [
  { key: "main", title: null },
  { key: "talk", title: "Talk to people" },
  { key: "safety", title: "Safety" },
] as const;

export function Sidebar({ admin, counts }: { admin: AdminUser; counts: NavCounts }) {
  const pathname = usePathname();
  return (
    <aside className="bg-side sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col px-3.5 py-5 lg:flex">
      <Link href="/" className="flex items-center gap-2.5 px-2 pb-5">
        <BrandMark size={38} />
        <div className="leading-tight">
          <div className="text-[16px] font-extrabold tracking-tight">
            <BrandName suffix="Admin" />
          </div>
          <div className="mt-0.5 text-[11px] font-semibold opacity-75">Owner console</div>
        </div>
      </Link>

      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto">
        {SECTIONS.map((s) => (
          <div key={s.key}>
            {s.title && (
              <div className="px-3 pb-1 pt-4 text-[10.5px] font-bold uppercase tracking-[0.1em] opacity-50">{s.title}</div>
            )}
            {NAV.filter((n) => n.section === s.key).map((n) => {
              const on = isActive(pathname, n.href);
              const Icon = on ? n.IconOn : n.Icon;
              const badge = n.badge ? counts[n.badge] : 0;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-semibold transition",
                    on ? "bg-white/15 opacity-100 ring-1 ring-inset ring-white/10" : "opacity-80 hover:bg-white/8 hover:opacity-100",
                  )}
                >
                  <PendingIcon Icon={Icon} size={19} />
                  {n.label}
                  {badge > 0 && (
                    <span className="ml-auto rounded-full bg-[#f59e0b] px-2 py-0.5 text-[10.5px] font-extrabold text-stone-900">
                      {badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <a
        href={MAIN_APP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mb-2 flex items-center gap-2 rounded-xl px-3 py-2 text-[12px] font-semibold opacity-75 hover:opacity-100"
      >
        <PiArrowSquareOutBold size={15} />
        Open Splitova
      </a>
      <div className="flex items-center gap-2.5 rounded-2xl bg-white/10 p-2.5">
        <Avatar user={{ id: admin.id, full_name: admin.name, avatar_url: admin.avatar }} size={34} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12.5px] font-bold">{admin.name}</div>
          <div className="text-[11px] opacity-70">{admin.role === "owner" ? "Owner" : "Admin"}</div>
        </div>
        <SignOutButton iconSize={16} className="grid h-8 w-8 place-items-center rounded-lg opacity-80 hover:bg-white/10 hover:opacity-100" />
      </div>
    </aside>
  );
}
