"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PiArrowSquareOutBold } from "react-icons/pi";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/components/ui/cn";
import { Modal } from "@/components/ui/modal";
import type { AdminUser } from "@/lib/auth/require-admin";
import { MAIN_APP_URL } from "@/lib/env";
import { useUi } from "@/store/ui";
import { DOCK, isActive, NAV } from "./nav-items";
import { ThemeToggle } from "./theme-toggle";
import { SignOutButton } from "@/components/ui/sign-out-button";
import { PendingIcon } from "./link-pending";

export function MoreSheet({ admin }: { admin: AdminUser }) {
  const open = useUi((s) => s.moreOpen);
  const setOpen = useUi((s) => s.setMoreOpen);
  const pathname = usePathname();
  const rest = NAV.filter((n) => !DOCK.includes(n.href));
  return (
    <Modal open={open} onClose={() => setOpen(false)} label="More">
      <div className="flex items-center gap-3">
        <Avatar user={{ id: admin.id, full_name: admin.name, avatar_url: admin.avatar }} size={44} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] font-extrabold">{admin.name}</div>
          <div className="truncate text-[12px] text-mut">{admin.email}</div>
        </div>
        <ThemeToggle />
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2">
        {rest.map((n) => {
          const on = isActive(pathname, n.href);
          const Icon = on ? n.IconOn : n.Icon;
          return (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-2xl px-2 py-3.5 text-center text-[11.5px] font-bold",
                on ? "bg-sel text-acc ring-1 ring-acc/30" : "bg-soft text-tx",
              )}
            >
              <PendingIcon Icon={Icon} size={24} />
              {n.label}
            </Link>
          );
        })}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <a
          href={MAIN_APP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-chip text-[12.5px] font-bold"
        >
          <PiArrowSquareOutBold size={15} /> Open app
        </a>
        <SignOutButton className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-negbg text-[12.5px] font-bold text-neg">
          Sign out
        </SignOutButton>
      </div>
    </Modal>
  );
}
