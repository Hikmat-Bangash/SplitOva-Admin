"use client";

import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PiLightbulbFilamentFill, PiMagnifyingGlassBold, PiNotePencilBold } from "react-icons/pi";
import { setFeedbackStatus } from "@/app/actions/talk";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/components/ui/cn";
import { Empty } from "@/components/ui/empty";
import { Pill } from "@/components/ui/pill";
import { Segmented } from "@/components/ui/segmented";
import { timeAgo } from "@/lib/format";
import type { FeedbackItem, FeedbackStatus, Priority } from "@/lib/types";
import { FeedbackDrawer, STATUS_LABEL } from "./feedback-drawer";
import { PRIORITY, PriorityPill } from "./priority";

const COLUMNS: { status: FeedbackStatus; hint: string; dot: string }[] = [
  { status: "new", hint: "Not read yet", dot: "bg-amber" },
  { status: "seen", hint: "Read, thinking about it", dot: "bg-mut" },
  { status: "planned", hint: "Going to build", dot: "bg-acc" },
  { status: "done", hint: "Shipped", dot: "bg-pos" },
];

export function RequestsBoard({ items, openId }: { items: FeedbackItem[]; openId: string | null }) {
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const [priority, setPriority] = useState<Priority | "all">("all");
  const [area, setArea] = useState("all");
  const [tab, setTab] = useState<FeedbackStatus>("new");
  const [open, setOpen] = useState<string | null>(openId);

  const areas = useMemo(() => [...new Set(items.map((i) => i.topic).filter(Boolean) as string[])].sort(), [items]);
  const shown = items
    .filter((i) => priority === "all" || i.priority === priority)
    .filter((i) => area === "all" || i.topic === area)
    .filter((i) => {
      const s = q.trim().toLowerCase();
      return !s || `${i.title} ${i.message} ${i.requester?.full_name}`.toLowerCase().includes(s);
    })
    .sort((a, b) => PRIORITY[a.priority ?? "nice"].rank - PRIORITY[b.priority ?? "nice"].rank || b.created_at.localeCompare(a.created_at));
  const by = (s: FeedbackStatus) => shown.filter((i) => i.status === s);
  const current = items.find((i) => i.id === open) ?? null;

  function openItem(i: FeedbackItem) {
    setOpen(i.id);
    window.history.replaceState(null, "", `${pathname}?open=${i.id}`);
    // Opening a new one counts as reading it.
    if (i.status === "new") setFeedbackStatus({ id: i.id, status: "seen", notify: false }).then(() => router.refresh());
  }
  function close() {
    setOpen(null);
    window.history.replaceState(null, "", pathname);
  }

  return (
    <>
      <div className="mb-3.5 flex flex-wrap items-center gap-2">
        <label className="flex h-10 min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-line bg-card px-3 text-[13px] sm:max-w-[320px]">
          <PiMagnifyingGlassBold size={15} className="text-mut" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ideas or people" className="h-full flex-1 bg-transparent outline-none placeholder:text-mut" />
        </label>
        <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 no-scrollbar sm:mx-0 sm:px-0">
          {(["all", "must", "important", "nice"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPriority(p)}
              className={cn(
                "shrink-0 rounded-xl border px-3 py-2 text-[12px] font-bold",
                priority === p ? "border-acc bg-acc text-btntx" : "border-line bg-card text-mut",
              )}
            >
              {p === "all" ? "Any priority" : PRIORITY[p].label}
            </button>
          ))}
        </div>
        {areas.length > 0 && (
          <select
            aria-label="App area"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="h-10 rounded-xl border border-line bg-card px-2.5 text-[12px] font-bold outline-none"
          >
            <option value="all">Every part of the app</option>
            {areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-[20px] border border-line bg-card">
          <Empty icon={PiLightbulbFilamentFill} title="No feature requests yet" body="When someone taps “Request a feature” in Settings, it lands here." />
        </div>
      ) : (
        <>
          {/* Phone: status tabs */}
          <div className="lg:hidden">
            <Segmented
              className="mb-3 w-full [&>button]:flex-1 [&>button]:justify-center"
              size="sm"
              value={tab}
              onChange={setTab}
              options={COLUMNS.map((c) => ({ value: c.status, label: STATUS_LABEL[c.status], count: by(c.status).length }))}
            />
            <CardList items={by(tab)} onOpen={openItem} />
          </div>

          {/* Desktop: board */}
          <div className="hidden gap-3 lg:grid lg:grid-cols-4">
            {COLUMNS.map((c) => (
              <section key={c.status} className="flex min-h-[200px] flex-col rounded-[20px] bg-soft p-2.5">
                <header className="flex items-center gap-2 px-1.5 pb-2.5 pt-1">
                  <i className={cn("h-2 w-2 rounded-full", c.dot)} />
                  <b className="text-[13px] font-extrabold">{STATUS_LABEL[c.status]}</b>
                  <span className="rounded-full bg-card px-2 text-[11px] font-bold text-mut">{by(c.status).length}</span>
                  <span className="ml-auto text-[10.5px] text-mut">{c.hint}</span>
                </header>
                <CardList items={by(c.status)} onOpen={openItem} />
              </section>
            ))}
          </div>
        </>
      )}

      <FeedbackDrawer item={current} onClose={close} />
    </>
  );
}

function CardList({ items, onOpen }: { items: FeedbackItem[]; onOpen: (i: FeedbackItem) => void }) {
  if (!items.length) return <p className="px-2 py-6 text-center text-[12px] text-mut">Nothing here.</p>;
  return (
    <ul className="space-y-2">
      {items.map((i) => (
        <li key={i.id}>
          <button
            onClick={() => onOpen(i)}
            className={cn(
              "w-full rounded-2xl border bg-card p-3 text-left shadow-soft transition hover:-translate-y-0.5 hover:shadow-card",
              i.status === "new" ? "border-amber/50" : "border-line",
            )}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {i.priority && <PriorityPill p={i.priority} />}
              {i.topic && <Pill tone="gray">{i.topic}</Pill>}
              {i.admin_note && (
                <span title="Has a private note" className="ml-auto text-mut">
                  <PiNotePencilBold size={13} />
                </span>
              )}
            </div>
            <h3 className="mt-2 text-[13.5px] font-extrabold leading-snug">{i.title}</h3>
            <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-mut">{i.message}</p>
            <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-mut">
              <Avatar user={i.requester} size={18} />
              <span className="truncate font-semibold text-tx">{i.requester?.full_name ?? "Someone"}</span>
              <span className="ml-auto shrink-0">{timeAgo(i.created_at)}</span>
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
}
