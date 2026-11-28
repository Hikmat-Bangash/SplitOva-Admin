"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { PiChatCenteredTextFill, PiNotePencilBold, PiStarFill } from "react-icons/pi";
import { setFeedbackStatus } from "@/app/actions/talk";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { Empty } from "@/components/ui/empty";
import { Pill } from "@/components/ui/pill";
import { Segmented } from "@/components/ui/segmented";
import { timeAgo } from "@/lib/format";
import type { FeedbackItem } from "@/lib/types";
import { FeedbackDrawer, STATUS_LABEL } from "./feedback-drawer";

type Tab = "all" | "new" | "seen" | "done";
const MOOD = ["", "Bad", "Not great", "Okay", "Good", "Love it"];

export function FeedbackInbox({ items, openId }: { items: FeedbackItem[]; openId: string | null }) {
  const router = useRouter();
  const pathname = usePathname();
  const [tab, setTab] = useState<Tab>("all");
  const [topic, setTopic] = useState<string | null>(null);
  const [rating, setRating] = useState<number | null>(null);
  const [open, setOpen] = useState<string | null>(openId);

  const topics = [...new Set(items.map((i) => i.topic).filter(Boolean) as string[])].sort();
  const shown = items
    .filter((i) => tab === "all" || i.status === tab || (tab === "seen" && i.status === "planned"))
    .filter((i) => !topic || i.topic === topic)
    .filter((i) => !rating || i.rating === rating);
  const count = (t: Tab) => (t === "all" ? items.length : items.filter((i) => i.status === t).length);
  const current = items.find((i) => i.id === open) ?? null;

  const ratings = items.map((i) => i.rating ?? 0).filter(Boolean);
  const avg = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
  const dist = [5, 4, 3, 2, 1].map((r) => ({ r, n: ratings.filter((x) => x === r).length }));
  const maxN = Math.max(1, ...dist.map((d) => d.n));

  function openItem(i: FeedbackItem) {
    setOpen(i.id);
    window.history.replaceState(null, "", `${pathname}?open=${i.id}`);
    if (i.status === "new") setFeedbackStatus({ id: i.id, status: "seen", notify: false }).then(() => router.refresh());
  }

  return (
    <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[320px_1fr] lg:items-start">
      <Card className="lg:sticky lg:top-20">
        <div className="flex items-end gap-3">
          <span className="text-[44px] font-extrabold leading-none tracking-tight">{avg ? avg.toFixed(1) : "—"}</span>
          <div className="pb-1">
            <div className="flex text-amber">
              {[1, 2, 3, 4, 5].map((s) => (
                <PiStarFill key={s} size={16} className={s <= Math.round(avg) ? "" : "opacity-25"} />
              ))}
            </div>
            <div className="text-[11.5px] font-semibold text-mut">from {ratings.length} ratings</div>
          </div>
        </div>
        <ul className="mt-4 space-y-1.5">
          {dist.map(({ r, n }) => (
            <li key={r}>
              <button
                onClick={() => setRating(rating === r ? null : r)}
                className={cn("grid w-full grid-cols-[64px_1fr_24px] items-center gap-2 rounded-lg px-1 py-0.5 text-[11.5px] font-semibold", rating === r && "bg-sel")}
              >
                <span className="text-left">
                  {r} ★ <span className="text-mut">{MOOD[r]}</span>
                </span>
                <span className="h-2 overflow-hidden rounded-full bg-chip">
                  <span className="block h-full rounded-full bg-c1" style={{ width: `${(n / maxN) * 100}%` }} />
                </span>
                <span className="text-right text-mut">{n}</span>
              </button>
            </li>
          ))}
        </ul>
        {topics.length > 0 && (
          <>
            <p className="mb-2 mt-5 text-[12px] font-bold">Topics</p>
            <div className="flex flex-wrap gap-1.5">
              {topics.map((t) => (
                <button
                  key={t}
                  onClick={() => setTopic(topic === t ? null : t)}
                  className={cn("rounded-full px-2.5 py-1 text-[11.5px] font-bold", topic === t ? "bg-acc text-btntx" : "bg-chip text-mut")}
                >
                  {t} · {items.filter((i) => i.topic === t).length}
                </button>
              ))}
            </div>
          </>
        )}
      </Card>

      <div>
        <Segmented
          className="mb-3"
          value={tab}
          onChange={setTab}
          options={(["all", "new", "seen", "done"] as Tab[]).map((t) => ({
            value: t,
            label: t === "all" ? "All" : STATUS_LABEL[t],
            count: count(t),
          }))}
        />
        {shown.length === 0 ? (
          <Card>
            <Empty icon={PiChatCenteredTextFill} title="Nothing here" body={items.length ? "Try another filter." : "When someone taps “Send feedback” in Settings, it lands here."} />
          </Card>
        ) : (
          <ul className="space-y-2">
            {shown.map((i) => (
              <li key={i.id}>
                <button
                  onClick={() => openItem(i)}
                  className={cn(
                    "w-full rounded-[18px] border bg-card p-4 text-left shadow-soft transition hover:-translate-y-0.5 hover:shadow-card",
                    i.status === "new" ? "border-amber/50" : "border-line",
                  )}
                >
                  <div className="flex items-center gap-2">
                    <Avatar user={i.requester} size={30} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12.5px] font-bold">{i.requester?.full_name ?? "Someone"}</div>
                      <div className="text-[10.5px] text-mut">{timeAgo(i.created_at)}</div>
                    </div>
                    <span className="text-[13px] text-amber" aria-label={`${i.rating} stars`}>
                      {"★".repeat(i.rating ?? 0)}
                      <span className="opacity-25">{"★".repeat(5 - (i.rating ?? 0))}</span>
                    </span>
                  </div>
                  <p className="mt-2.5 line-clamp-3 text-[13px] leading-relaxed">{i.message}</p>
                  <div className="mt-2.5 flex items-center gap-1.5">
                    {i.status === "new" && <Pill tone="warn">New</Pill>}
                    {i.topic && <Pill tone={i.topic === "Something broke" ? "bad" : "gray"}>{i.topic}</Pill>}
                    {i.admin_note && <PiNotePencilBold size={13} className="ml-auto text-mut" />}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <FeedbackDrawer
        item={current}
        onClose={() => {
          setOpen(null);
          window.history.replaceState(null, "", pathname);
        }}
      />
    </div>
  );
}
