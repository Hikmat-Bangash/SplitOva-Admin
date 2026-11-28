"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { PiMagnifyingGlassBold, PiMegaphoneFill, PiPaperPlaneTiltBold, PiXBold } from "react-icons/pi";
import { toast } from "sonner";
import { search, sendAnnouncement } from "@/app/actions/talk";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { LogoMark } from "@/components/ui/logo";
import { Segmented } from "@/components/ui/segmented";
import type { SearchResult } from "@/lib/data/queries";
import { useUi } from "@/store/ui";
import { Spinner } from "@/components/ui/spinner";

type Person = SearchResult["users"][number];

export function Composer({ reach }: { reach: number }) {
  const router = useRouter();
  const ask = useUi((s) => s.ask);
  const [audience, setAudience] = useState<"all" | "one">("all");
  const [person, setPerson] = useState<Person | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const ready = title.trim().length >= 2 && (audience === "all" || !!person);

  async function deliver(): Promise<boolean> {
    const r = await sendAnnouncement({ title, body: body || undefined, userId: audience === "one" ? person!.id : null });
    if (!r.ok) {
      toast.error("Couldn't send", { description: r.error });
      return false;
    }
    toast.success(`Sent to ${r.data?.sent ?? 0} ${r.data?.sent === 1 ? "person" : "people"}`);
    setTitle("");
    setBody("");
    router.refresh();
    return true;
  }

  async function send() {
    const who = audience === "all" ? `${reach.toLocaleString("en-IN")} people` : person!.full_name;
    setBusy(true);
    await ask({
      tone: "info",
      icon: PiMegaphoneFill,
      title: `Send to ${who}?`,
      body: "It shows in their notifications inside Hisaab Barabar straight away. You can't unsend it.",
      confirmLabel: "Send now",
      action: deliver,
    });
    setBusy(false);
  }

  return (
    <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-[1.2fr_1fr]">
      <Card>
        <p className="mb-2 text-[12px] font-bold">Who gets it?</p>
        <Segmented
          value={audience}
          onChange={setAudience}
          options={[
            { value: "all", label: `Everyone (${reach})` },
            { value: "one", label: "One person" },
          ]}
        />
        {audience === "one" && <PersonPicker value={person} onChange={setPerson} />}

        <label className="mt-4 block">
          <span className="flex justify-between text-[12px] font-bold">
            Title <span className="font-medium text-mut">{title.length}/80</span>
          </span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={80}
            placeholder="e.g. New: receipt photos!"
            className="mt-2 h-11 w-full rounded-xl border border-line bg-soft px-3 text-[13.5px] font-semibold outline-none focus:border-acc"
          />
        </label>
        <label className="mt-3 block">
          <span className="flex justify-between text-[12px] font-bold">
            Message <span className="font-medium text-mut">{body.length}/300 · optional</span>
          </span>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={300}
            rows={4}
            placeholder="Keep it short and simple."
            className="mt-2 w-full resize-none rounded-xl border border-line bg-soft p-3 text-[13px] outline-none focus:border-acc"
          />
        </label>
        <Button className="mt-4 w-full sm:w-auto" disabled={!ready} loading={busy} onClick={send}>
          <PiPaperPlaneTiltBold size={15} />
          Send announcement
        </Button>
      </Card>

      <Card className="bg-soft">
        <p className="mb-3 text-[12px] font-bold text-mut">Preview · how it looks in the app</p>
        <div className="rounded-2xl bg-card p-3.5 shadow-card ring-1 ring-line">
          <div className="flex gap-3">
            <div className="relative shrink-0">
              <LogoMark size={42} />
              <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-[#0F766E] text-white ring-2 ring-card">
                <PiMegaphoneFill size={11} />
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className={cn("text-[13px] font-extrabold leading-snug", !title && "text-mut")}>{title || "Your title shows here"}</div>
              {body && <div className="mt-0.5 whitespace-pre-wrap text-[12px] text-mut">{body}</div>}
              <div className="mt-1 text-[10.5px] font-semibold text-mut">just now</div>
            </div>
          </div>
        </div>
        <p className="mt-3 text-[11.5px] leading-relaxed text-mut">
          It pops up as a toast if they have the app open, and stays in their Notifications list.
        </p>
      </Card>
    </div>
  );
}

function PersonPicker({ value, onChange }: { value: Person | null; onChange: (p: Person | null) => void }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Person[]>([]);
  const [pending, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  if (value)
    return (
      <div className="mt-3 flex items-center gap-3 rounded-2xl bg-soft p-2.5">
        <Avatar user={value} size={34} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-bold">{value.full_name}</div>
          <div className="truncate text-[11.5px] text-mut">{value.email}</div>
        </div>
        <button aria-label="Change person" onClick={() => onChange(null)} className="grid h-8 w-8 place-items-center rounded-lg bg-chip">
          <PiXBold size={13} />
        </button>
      </div>
    );

  return (
    <div className="mt-3">
      <label className="flex h-11 items-center gap-2 rounded-xl border border-line bg-soft px-3">
        <PiMagnifyingGlassBold size={15} className="text-mut" />
        <input
          value={q}
          onChange={(e) => {
            const v = e.target.value;
            setQ(v);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => start(async () => setRes((await search(v)).users.filter((u) => !u.deleted))), 200);
          }}
          placeholder="Search name or email"
          className="h-full flex-1 bg-transparent text-[13px] outline-none"
        />
        {pending && <Spinner size={15} className="text-acc" />}
      </label>
      {res.length > 0 && (
        <ul className="mt-1.5 max-h-56 overflow-y-auto rounded-xl border border-line bg-card p-1">
          {res.map((u) => (
            <li key={u.id}>
              <button onClick={() => onChange(u)} className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-soft">
                <Avatar user={u} size={28} />
                <span className="min-w-0">
                  <b className="block truncate text-[12.5px] font-bold">{u.full_name}</b>
                  <span className="block truncate text-[11px] text-mut">{u.email}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
