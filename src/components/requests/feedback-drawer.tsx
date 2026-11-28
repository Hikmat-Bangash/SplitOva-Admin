"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  PiBellRingingBold,
  PiDesktopBold,
  PiDeviceMobileBold,
  PiFloppyDiskBold,
  PiLightbulbFilamentFill,
  PiMapPinBold,
  PiStarFill,
  PiUsersFourBold,
} from "react-icons/pi";
import { toast } from "sonner";
import { setFeedbackStatus } from "@/app/actions/talk";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { Drawer } from "@/components/ui/modal";
import { Pill } from "@/components/ui/pill";
import { Spinner } from "@/components/ui/spinner";
import { describeDevice } from "@/lib/device";
import { dateTime } from "@/lib/format";
import type { FeedbackItem, FeedbackStatus } from "@/lib/types";
import { useUi } from "@/store/ui";
import { PriorityPill } from "./priority";

export const STATUS_LABEL: Record<FeedbackStatus, string> = { new: "New", seen: "Seen", planned: "Planned", done: "Done" };

/** Details of one feature request or feedback, with status, private note and "tell the person". */
export function FeedbackDrawer({ item, onClose }: { item: FeedbackItem | null; onClose: () => void }) {
  return (
    <Drawer
      open={!!item}
      onClose={onClose}
      title={
        item ? (
          <span className="flex items-center gap-2">
            {item.kind === "feature" ? <PiLightbulbFilamentFill className="text-warn" size={18} /> : <PiStarFill className="text-amber" size={17} />}
            {item.kind === "feature" ? "Feature request" : "Feedback"}
          </span>
        ) : null
      }
    >
      {item && <Body key={item.id} item={item} />}
    </Drawer>
  );
}

function Body({ item }: { item: FeedbackItem }) {
  const router = useRouter();
  const ask = useUi((s) => s.ask);
  const [note, setNote] = useState(item.admin_note ?? "");
  const [notify, setNotify] = useState(true);
  const [pending, setPending] = useState<FeedbackStatus | "note" | null>(null);
  const busy = pending !== null;
  const first = item.requester?.full_name.split(" ")[0] ?? "them";
  const statuses: FeedbackStatus[] = item.kind === "feature" ? ["new", "seen", "planned", "done"] : ["new", "seen", "done"];
  const canNotify = item.kind === "feature" && !!item.requester && !item.requester.deleted;

  /** Save status + note. Resolves true when it worked. */
  async function persist(status: FeedbackStatus, tell: boolean): Promise<boolean> {
    const r = await setFeedbackStatus({ id: item.id, status, note, notify: tell });
    if (!r.ok) {
      toast.error("Couldn't save", { description: r.error });
      return false;
    }
    toast.success(tell ? `Saved · ${first} will see it in the app` : "Saved");
    router.refresh();
    return true;
  }

  async function run(what: FeedbackStatus | "note", status: FeedbackStatus) {
    setPending(what);
    await persist(status, false);
    setPending(null);
  }

  async function changeStatus(s: FeedbackStatus) {
    if (s === item.status || busy) return;
    if (s !== "planned" && s !== "done") return run(s, s);
    const tell = canNotify && notify;
    await ask({
      tone: "info",
      icon: PiLightbulbFilamentFill,
      title: `Mark as ${STATUS_LABEL[s]}?`,
      body: tell ? (
        <>
          {first} will get a notification:{" "}
          <b className="text-tx">
            “Your idea “{item.title}” {s === "planned" ? "is planned" : "is now in the app!"}”
          </b>
        </>
      ) : (
        "Nobody will be notified."
      ),
      confirmLabel: tell ? `Mark ${STATUS_LABEL[s].toLowerCase()} & tell ${first}` : `Mark ${STATUS_LABEL[s].toLowerCase()}`,
      action: () => persist(s, tell),
    });
  }

  const ua = item.meta?.user_agent;
  return (
    <div className="space-y-4">
      <div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Pill tone={item.status === "new" ? "warn" : item.status === "done" ? "ok" : "info"}>{STATUS_LABEL[item.status]}</Pill>
          {item.priority && <PriorityPill p={item.priority} />}
          {item.topic && <Pill tone="gray">{item.topic}</Pill>}
          {item.rating && (
            <Pill tone="warn">
              {"★".repeat(item.rating)}
              <span className="opacity-40">{"★".repeat(5 - item.rating)}</span>
            </Pill>
          )}
        </div>
        {item.title && <h2 className="mt-3 text-[19px] font-extrabold leading-snug tracking-tight">{item.title}</h2>}
        <p className="mt-2 whitespace-pre-wrap rounded-2xl bg-card p-4 text-[13.5px] leading-relaxed shadow-soft">{item.message}</p>
        <p className="mt-2 text-[11.5px] text-mut">Sent {dateTime(item.created_at)}</p>
      </div>

      {item.requester && (
        <Link href={`/users/${item.requester.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-card p-3 transition hover:border-acc/40">
          <Avatar user={item.requester} size={40} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] font-bold">{item.requester.full_name}</div>
            <div className="truncate text-[11.5px] text-mut">{item.requester_email ?? "Email removed"}</div>
          </div>
          <span className="text-[11.5px] font-bold text-acc">Profile →</span>
        </Link>
      )}

      <div className="grid grid-cols-2 gap-2 text-[11.5px]">
        <Info Icon={item.meta?.installed ? PiDeviceMobileBold : PiDesktopBold} label="Using" value={item.meta?.installed ? "Installed app" : "Browser"} />
        <Info Icon={PiDesktopBold} label="Device" value={describeDevice(ua)} />
        <Info Icon={PiMapPinBold} label="Screen" value={item.meta?.screen ?? "—"} />
        <Info Icon={PiUsersFourBold} label="Group" value={item.group?.name ?? "—"} />
      </div>

      <div>
        <p className="mb-2 text-[12px] font-bold">Status</p>
        <div className={cn("grid gap-1.5", statuses.length === 4 ? "grid-cols-4" : "grid-cols-3")}>
          {statuses.map((s) => (
            <button
              key={s}
              disabled={busy}
              aria-busy={pending === s || undefined}
              onClick={() => changeStatus(s)}
              className={cn(
                "grid h-9 place-items-center rounded-xl text-[12px] font-bold transition disabled:cursor-wait",
                item.status === s || pending === s ? "bg-acc text-btntx" : "bg-chip text-mut hover:text-tx",
              )}
            >
              {pending === s ? <Spinner size={15} /> : STATUS_LABEL[s]}
            </button>
          ))}
        </div>
        {canNotify && (
          <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-[12px] font-semibold text-mut">
            <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} className="h-4 w-4 accent-[var(--acc)]" />
            <PiBellRingingBold size={14} /> Tell {first} in the app when it&apos;s Planned or Done
          </label>
        )}
      </div>

      <div>
        <p className="mb-2 text-[12px] font-bold">
          Private note <span className="font-medium text-mut">(only admins see this)</span>
        </p>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={2000}
          rows={3}
          placeholder="e.g. Doing this in December"
          className="w-full resize-none rounded-xl border border-line bg-card p-3 text-[13px] outline-none focus:border-acc"
        />
        <Button
          size="sm"
          variant="outline"
          className="mt-2"
          disabled={busy || note === (item.admin_note ?? "")}
          loading={pending === "note"}
          onClick={() => run("note", item.status)}
        >
          <PiFloppyDiskBold size={14} /> Save note
        </Button>
      </div>
    </div>
  );
}

function Info({ Icon, label, value }: { Icon: typeof PiDesktopBold; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-card px-3 py-2 shadow-soft">
      <div className="flex items-center gap-1 text-[10.5px] font-bold text-mut">
        <Icon size={12} /> {label}
      </div>
      <div className="mt-0.5 truncate font-bold">{value}</div>
    </div>
  );
}
