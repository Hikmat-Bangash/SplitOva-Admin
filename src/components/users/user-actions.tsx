"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  PiCheckBold,
  PiCopyBold,
  PiDotsThreeBold,
  PiLockKeyOpenFill,
  PiPaperPlaneTiltBold,
  PiProhibitBold,
  PiProhibitFill,
  PiShieldCheck,
  PiUserBold,
  PiUserMinusBold,
  PiUserMinusFill,
  PiWarningDiamondFill,
  PiXCircleFill,
} from "react-icons/pi";
import { toast } from "sonner";
import { blockUser, deleteUser, sendMessage, unblockUser } from "@/app/actions/users";
import { Balance } from "@/components/money/rows";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { Modal } from "@/components/ui/modal";
import { fullDate, plural } from "@/lib/format";
import { BLOCK_DURATIONS, type BlockDuration } from "@/lib/guards";
import type { ActionResult, UserRow } from "@/lib/types";
import { useUi } from "@/store/ui";

export type ActionUser = Pick<
  UserRow,
  "id" | "full_name" | "email" | "avatar_url" | "status" | "groups" | "net" | "is_admin" | "blocked_at" | "blocked_until" | "block_reason"
>;

const firstName = (u: ActionUser) => u.full_name.split(" ")[0];

/** Why this account can't be blocked or deleted, or null if it can. */
function lockReason(u: ActionUser, meId: string) {
  if (u.id === meId) return "This is your own account.";
  if (u.is_admin) return "Admins can't be blocked or deleted. Remove them as admin in Settings first.";
  return null;
}

function useUserActions(user: ActionUser, meId: string) {
  const router = useRouter();
  const ask = useUi((s) => s.ask);
  const [, start] = useTransition();
  const [blockOpen, setBlockOpen] = useState(false);
  const [messageOpen, setMessageOpen] = useState(false);
  const locked = lockReason(user, meId);

  /** Toast the result, refresh the data, and tell the caller whether it worked. */
  const done = (r: ActionResult, ok: string) => {
    if (r.ok) {
      toast.success(ok);
      start(() => router.refresh());
    } else toast.error("That didn't work", { description: r.error });
    return r.ok;
  };

  const unblock = async () => {
    await ask({
      tone: "ok",
      icon: PiLockKeyOpenFill,
      title: `Unblock ${user.full_name}?`,
      body: (
        <>
          {user.block_reason ? <>They were blocked for “{user.block_reason}”. </> : null}
          Once unblocked, {firstName(user)} can sign in again straight away.
        </>
      ),
      confirmLabel: "Unblock",
      action: async () => done(await unblockUser({ userId: user.id }), `${firstName(user)} is unblocked`),
    });
  };

  const remove = async () => {
    await ask({
      tone: "danger",
      icon: PiUserMinusFill,
      title: `Delete ${user.full_name}'s account?`,
      body: (
        <div className="space-y-3">
          <p>This can&apos;t be undone. Their old records stay in the database, so friends&apos; totals stay correct.</p>
          <ul className="space-y-1.5 text-[12.5px] text-tx">
            <Line bad>Signed out and can never sign in again</Line>
            <Line bad>Name shows as “Deleted user”, photo and email are removed</Line>
            <Line bad>Taken out of {plural(user.groups, "group")}</Line>
            <Line>Old expenses and payments stay, so no one&apos;s balance changes</Line>
          </ul>
        </div>
      ),
      confirmLabel: "Delete account",
      typeToConfirm: "DELETE",
      action: async () => done(await deleteUser({ userId: user.id, confirm: "DELETE" }), "Account deleted"),
    });
  };

  const dialogs = (
    <>
      <BlockDialog user={user} open={blockOpen} onClose={() => setBlockOpen(false)} onDone={(r) => void done(r, `${firstName(user)} is blocked`)} />
      <MessageDialog user={user} open={messageOpen} onClose={() => setMessageOpen(false)} />
    </>
  );

  return { locked, openBlock: () => setBlockOpen(true), openMessage: () => setMessageOpen(true), unblock, remove, dialogs };
}

function Line({ children, bad }: { children: React.ReactNode; bad?: boolean }) {
  return (
    <li className="flex gap-2">
      {bad ? <PiXCircleFill size={15} className="mt-0.5 shrink-0 text-neg" /> : <PiCheckBold size={15} className="mt-0.5 shrink-0 text-pos" />}
      <span>{children}</span>
    </li>
  );
}

/* ---------------- Block dialog ---------------- */

function BlockDialog({
  user,
  open,
  onClose,
  onDone,
}: {
  user: ActionUser;
  open: boolean;
  onClose: () => void;
  onDone: (r: ActionResult) => void;
}) {
  const [duration, setDuration] = useState<BlockDuration>("7d");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const label = BLOCK_DURATIONS.find((d) => d.value === duration)!.label;

  async function submit() {
    setBusy(true);
    const r = await blockUser({ userId: user.id, duration, reason: reason.trim() || undefined });
    setBusy(false);
    if (r.ok) {
      onClose();
      setReason("");
    }
    onDone(r);
  }

  return (
    <Modal open={open} onClose={() => !busy && onClose()} label={`Block ${user.full_name}`}>
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-warnbg text-warn">
        <PiProhibitFill size={24} />
      </span>
      <h2 className="mt-4 text-[18px] font-extrabold tracking-tight">Block {user.full_name}?</h2>
      <p className="mt-1.5 text-[13px] leading-relaxed text-mut">
        {firstName(user)} is signed out right away. When they open Hisaab Barabar they see a “blocked” screen with the time left and a
        way to contact you, until the block ends.
      </p>
      <div className="my-4 flex items-center gap-3 rounded-2xl bg-soft p-2.5">
        <Avatar user={user} size={36} />
        <div className="min-w-0">
          <div className="truncate text-[13px] font-bold">{user.full_name}</div>
          <div className="text-[11.5px] text-mut">
            {plural(user.groups, "group")} · <Balance net={user.net} />
          </div>
        </div>
      </div>
      <ul className="space-y-1.5 text-[12.5px]">
        <Line>Their expenses and balances stay as they are</Line>
        <Line>Friends still see them in their groups</Line>
        <Line>It ends by itself on time; nothing else to do</Line>
        <Line>You can unblock any time</Line>
      </ul>

      <p className="mb-2 mt-5 text-[12px] font-bold">How long?</p>
      <div className="grid grid-cols-4 gap-1.5">
        {BLOCK_DURATIONS.map((d) => (
          <button
            key={d.value}
            onClick={() => setDuration(d.value)}
            disabled={busy}
            className={cn(
              "rounded-xl px-1 py-2 text-[11.5px] font-bold leading-tight",
              duration === d.value ? "bg-sel text-acc ring-[1.5px] ring-inset ring-acc" : "bg-chip text-mut",
            )}
          >
            {d.label}
          </button>
        ))}
      </div>
      <label className="mt-4 block">
        <span className="text-[12px] font-bold">
          Reason <span className="font-medium text-mut">(only admins see this)</span>
        </span>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={500}
          rows={2}
          disabled={busy}
          placeholder="e.g. Adding fake expenses to the Hostel group"
          className="mt-2 w-full resize-none rounded-xl border border-line bg-soft p-3 text-[13px] outline-none focus:border-acc"
        />
      </label>
      <div className="mt-5 flex gap-2">
        <Button variant="ghost" className="w-[96px] shrink-0" onClick={onClose} disabled={busy}>
          Cancel
        </Button>
        <Button variant="amber" className="flex-1" onClick={submit} loading={busy}>
          <PiProhibitBold size={15} />
          {duration === "forever" ? "Block" : `Block for ${label}`}
        </Button>
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-mut">
        <PiShieldCheck size={13} /> This will be saved in the audit log.
      </p>
    </Modal>
  );
}

/* ---------------- Message dialog ---------------- */

function MessageDialog({ user, open, onClose }: { user: ActionUser; open: boolean; onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const ok = title.trim().length >= 2;

  async function send() {
    setBusy(true);
    const r = await sendMessage({ userId: user.id, title, body: body || undefined });
    setBusy(false);
    if (r.ok) {
      toast.success(`Sent to ${firstName(user)}`, { description: "It shows in their notifications." });
      setTitle("");
      setBody("");
      onClose();
    } else toast.error("Couldn't send", { description: r.error });
  }

  return (
    <Modal open={open} onClose={() => !busy && onClose()} label={`Message ${user.full_name}`}>
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sel text-acc">
        <PiPaperPlaneTiltBold size={22} />
      </span>
      <h2 className="mt-4 text-[18px] font-extrabold tracking-tight">Message {firstName(user)}</h2>
      <p className="mt-1 text-[13px] text-mut">It appears in their notifications inside the app.</p>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={120}
        placeholder="Title, e.g. Your payment issue is fixed"
        className="mt-4 h-11 w-full rounded-xl border border-line bg-soft px-3 text-[13px] font-semibold outline-none focus:border-acc"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        maxLength={500}
        rows={3}
        placeholder="Message (optional)"
        className="mt-2 w-full resize-none rounded-xl border border-line bg-soft p-3 text-[13px] outline-none focus:border-acc"
      />
      <div className="mt-4 flex gap-2">
        <Button variant="ghost" className="w-[96px] shrink-0" onClick={onClose} disabled={busy}>
          Cancel
        </Button>
        <Button className="flex-1" onClick={send} disabled={!ok} loading={busy}>
          <PiPaperPlaneTiltBold size={15} />
          Send
        </Button>
      </div>
    </Modal>
  );
}

/* ---------------- Row ⋯ menu ---------------- */

export function RowMenu({ user, meId }: { user: ActionUser; meId: string }) {
  const router = useRouter();
  const a = useUserActions(user, meId);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const item = "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-semibold hover:bg-soft disabled:opacity-40";
  const deleted = user.status === "deleted";
  const run = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };

  return (
    <div ref={ref} className="relative">
      <button
        aria-label={`Actions for ${user.full_name}`}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "grid h-8 w-8 place-items-center rounded-lg border border-line bg-card text-tx",
          open && "border-acc bg-sel",
        )}
      >
        <PiDotsThreeBold size={16} />
      </button>
      {open && (
        <div className="absolute right-0 top-10 z-20 w-[210px] rounded-2xl border border-line bg-card p-1.5 shadow-card">
          <button className={item} onClick={run(() => router.push(`/users/${user.id}`))}>
            <PiUserBold size={15} /> Open profile
          </button>
          <button className={item} disabled={deleted} onClick={run(a.openMessage)}>
            <PiPaperPlaneTiltBold size={15} /> Send a message
          </button>
          <button
            className={item}
            disabled={!user.email}
            onClick={run(() => {
              navigator.clipboard.writeText(user.email ?? "");
              toast.success("Email copied");
            })}
          >
            <PiCopyBold size={15} /> Copy email
          </button>
          {!deleted && (
            <>
              <hr className="my-1 border-line" />
              {user.status === "blocked" ? (
                <button className={item} disabled={!!a.locked} onClick={run(a.unblock)}>
                  <PiLockKeyOpenFill size={15} className="text-pos" /> Unblock…
                </button>
              ) : (
                <button className={cn(item, "text-neg")} disabled={!!a.locked} onClick={run(a.openBlock)} title={a.locked ?? undefined}>
                  <PiProhibitBold size={15} /> Block…
                </button>
              )}
              <button className={cn(item, "text-neg")} disabled={!!a.locked} onClick={run(a.remove)} title={a.locked ?? undefined}>
                <PiUserMinusBold size={15} /> Delete account…
              </button>
            </>
          )}
        </div>
      )}
      {a.dialogs}
    </div>
  );
}

/* ---------------- Profile: message button + careful zone ---------------- */

export function ProfileActions({ user, meId }: { user: ActionUser; meId: string }) {
  const a = useUserActions(user, meId);
  const deleted = user.status === "deleted";
  return (
    <div className="space-y-3">
      {!deleted && (
        <Button variant="outline" className="w-full" onClick={a.openMessage}>
          <PiPaperPlaneTiltBold size={15} /> Send {firstName(user)} a message
        </Button>
      )}
      <div className="rounded-[18px] border-[1.5px] border-dashed border-neg/40 bg-negbg p-4">
        <h3 className="flex items-center gap-1.5 text-[13px] font-extrabold text-neg">
          <PiWarningDiamondFill size={16} /> Careful zone
        </h3>
        {deleted ? (
          <p className="mt-1 text-[11.5px] leading-relaxed text-mut">
            This account was deleted. Their history stays so friends&apos; balances don&apos;t change.
          </p>
        ) : (
          <>
            <p className="mt-1 text-[11.5px] leading-relaxed text-mut">
              {a.locked ??
                (user.status === "blocked"
                  ? `Blocked ${user.blocked_until ? `until ${fullDate(user.blocked_until)}` : "until you unblock"}${user.block_reason ? ` · “${user.block_reason}”` : ""}.`
                  : "Each button asks you to confirm first. Nothing is wiped from the database and friends' balances never change.")}
            </p>
            <div className="mt-3 flex gap-2">
              {user.status === "blocked" ? (
                <Button className="flex-1" size="sm" disabled={!!a.locked} onClick={a.unblock}>
                  <PiLockKeyOpenFill size={14} /> Unblock
                </Button>
              ) : (
                <Button variant="amber" className="flex-1" size="sm" disabled={!!a.locked} onClick={a.openBlock}>
                  <PiProhibitBold size={14} /> Block
                </Button>
              )}
              <Button variant="dangerOutline" className="flex-1" size="sm" disabled={!!a.locked} onClick={a.remove}>
                <PiUserMinusBold size={14} /> Delete
              </Button>
            </div>
          </>
        )}
      </div>
      {a.dialogs}
    </div>
  );
}
