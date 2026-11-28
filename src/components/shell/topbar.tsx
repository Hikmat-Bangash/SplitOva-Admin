"use client";

import Link from "next/link";
import { PiBellBold, PiMagnifyingGlassBold } from "react-icons/pi";
import { useUi } from "@/store/ui";
import type { NavCounts } from "./nav-items";
import { ThemeToggle } from "./theme-toggle";

/** Desktop-only strip above every page: search, alerts, theme. */
export function TopBar({ counts }: { counts: NavCounts }) {
  const setSearchOpen = useUi((s) => s.setSearchOpen);
  const unread = counts.new_requests + counts.new_feedback;
  return (
    <div className="sticky top-0 z-30 hidden items-center justify-end gap-2.5 bg-bg/85 px-8 py-3.5 backdrop-blur-md lg:flex">
      <button
        onClick={() => setSearchOpen(true)}
        className="flex h-10 w-[300px] items-center gap-2 rounded-xl border border-line bg-card px-3 text-[12.5px] text-mut transition hover:border-acc/40"
      >
        <PiMagnifyingGlassBold size={15} />
        Search people, emails, groups…
        <kbd className="ml-auto rounded-md bg-chip px-1.5 py-0.5 font-sans text-[10.5px] font-bold">⌘K</kbd>
      </button>
      <Link
        href={counts.new_requests ? "/requests" : "/feedback"}
        aria-label={`${unread} new requests and feedback`}
        className="relative grid h-10 w-10 place-items-center rounded-xl border border-line bg-card text-tx"
      >
        <PiBellBold size={17} />
        {unread > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-amber ring-2 ring-card" />}
      </Link>
      <ThemeToggle />
    </div>
  );
}
