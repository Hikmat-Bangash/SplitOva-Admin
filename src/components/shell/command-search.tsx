"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { PiArrowRightBold, PiMagnifyingGlassBold, PiUsersFourFill } from "react-icons/pi";
import { search } from "@/app/actions/talk";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/components/ui/cn";
import { Modal } from "@/components/ui/modal";
import { StatusPill } from "@/components/ui/pill";
import type { SearchResult } from "@/lib/data/queries";
import { useUi } from "@/store/ui";

export function CommandSearch() {
  const open = useUi((s) => s.searchOpen);
  const setOpen = useUi((s) => s.setSearchOpen);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!useUi.getState().searchOpen);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);

  return (
    <Modal open={open} onClose={() => setOpen(false)} label="Search" className="sm:max-w-[560px]">
      {open && <SearchBody onDone={() => setOpen(false)} />}
    </Modal>
  );
}

function SearchBody({ onDone }: { onDone: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [res, setRes] = useState<SearchResult>({ users: [], groups: [] });
  const [pending, start] = useTransition();
  const [cursor, setCursor] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const items = [
    ...res.users.map((u) => ({ key: u.id, href: `/users/${u.id}` })),
    ...res.groups.map((g) => ({ key: g.id, href: `/groups/${g.id}` })),
    ...(q.trim().length >= 2 ? [{ key: "all", href: `/users?q=${encodeURIComponent(q.trim())}` }] : []),
  ];

  function go(href: string) {
    onDone();
    router.push(href);
  }

  function onChange(v: string) {
    setQ(v);
    setCursor(0);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => start(async () => setRes(await search(v))), 180);
  }

  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setCursor((c) => Math.min(c + 1, items.length - 1));
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          setCursor((c) => Math.max(c - 1, 0));
        }
        if (e.key === "Enter" && items[cursor]) go(items[cursor].href);
      }}
    >
      <label className="flex items-center gap-3 rounded-2xl border-[1.5px] border-line bg-soft px-4 focus-within:border-acc">
        <PiMagnifyingGlassBold size={18} className="text-mut" />
        <input
          autoFocus
          value={q}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search people, emails, groups…"
          className="h-12 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-medium placeholder:text-mut"
        />
        {pending && <span className="h-4 w-4 animate-spin rounded-full border-2 border-acc border-t-transparent" />}
      </label>

      <div className="mt-3 max-h-[50dvh] overflow-y-auto">
        {q.trim().length < 2 ? (
          <p className="px-2 py-6 text-center text-[12.5px] text-mut">Type at least 2 letters. Use ↑ ↓ and Enter.</p>
        ) : items.length <= 1 && !pending ? (
          <p className="px-2 py-6 text-center text-[12.5px] text-mut">Nothing found for “{q}”.</p>
        ) : null}

        {res.users.length > 0 && <div className="px-2 pb-1 pt-2 text-[10.5px] font-bold uppercase tracking-wider text-mut">People</div>}
        {res.users.map((u, i) => (
          <button
            key={u.id}
            onClick={() => go(`/users/${u.id}`)}
            onMouseEnter={() => setCursor(i)}
            className={cn("flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left", cursor === i && "bg-sel")}
          >
            <Avatar user={u} size={34} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-bold">{u.full_name}</div>
              <div className="truncate text-[11.5px] text-mut">{u.email ?? "—"}</div>
            </div>
            <StatusPill status={u.status} />
          </button>
        ))}

        {res.groups.length > 0 && <div className="px-2 pb-1 pt-3 text-[10.5px] font-bold uppercase tracking-wider text-mut">Groups</div>}
        {res.groups.map((g, j) => {
          const i = res.users.length + j;
          return (
            <button
              key={g.id}
              onClick={() => go(`/groups/${g.id}`)}
              onMouseEnter={() => setCursor(i)}
              className={cn("flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left", cursor === i && "bg-sel")}
            >
              <span className="grid h-[34px] w-[34px] place-items-center rounded-xl bg-sel text-acc">
                <PiUsersFourFill size={17} />
              </span>
              <div className="flex-1 text-[13px] font-bold">{g.name}</div>
              <span className="text-[11.5px] text-mut">{g.members} people</span>
            </button>
          );
        })}

        {q.trim().length >= 2 && (
          <button
            onClick={() => go(`/users?q=${encodeURIComponent(q.trim())}`)}
            onMouseEnter={() => setCursor(items.length - 1)}
            className={cn(
              "mt-2 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-[12.5px] font-bold text-acc",
              cursor === items.length - 1 && "bg-sel",
            )}
          >
            See all users matching “{q.trim()}” <PiArrowRightBold size={13} />
          </button>
        )}
      </div>
    </div>
  );
}
