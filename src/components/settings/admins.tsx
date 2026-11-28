"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { PiCrownFill, PiTrashBold, PiUserGearFill, PiUserPlusBold } from "react-icons/pi";
import { toast } from "sonner";
import { addAdmin, removeAdmin } from "@/app/actions/admins";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Pill } from "@/components/ui/pill";
import { shortDate } from "@/lib/format";
import type { AdminRow } from "@/lib/types";
import { useUi } from "@/store/ui";

export function Admins({ rows, meId, isOwner }: { rows: AdminRow[]; meId: string; isOwner: boolean }) {
  const router = useRouter();
  const ask = useUi((s) => s.ask);
  const [email, setEmail] = useState("");
  const [busy, start] = useTransition();

  async function add() {
    const e = email.trim();
    const yes = await ask({
      tone: "warn",
      icon: PiUserGearFill,
      title: `Make ${e} an admin?`,
      body: "They will see every person, group and payment, and can block or delete accounts. Only add people you trust.",
      confirmLabel: "Make admin",
    });
    if (!yes) return;
    start(async () => {
      const r = await addAdmin({ email: e });
      if (!r.ok) return void toast.error("Couldn't add", { description: r.error });
      toast.success("Admin added");
      setEmail("");
      router.refresh();
    });
  }

  async function remove(a: AdminRow) {
    const yes = await ask({
      tone: "danger",
      title: `Remove ${a.user.full_name} as admin?`,
      body: "They lose access to this console straight away. Their Hisaab Barabar account is not touched.",
      confirmLabel: "Remove admin",
    });
    if (!yes) return;
    start(async () => {
      const r = await removeAdmin({ userId: a.user.id });
      if (!r.ok) return void toast.error("Couldn't remove", { description: r.error });
      toast.success("Admin removed");
      router.refresh();
    });
  }

  return (
    <div>
      <ul className="divide-y divide-line">
        {rows.map((a) => (
          <li key={a.user.id} className="flex items-center gap-3 py-2.5">
            <Avatar user={a.user} size={36} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <b className="truncate text-[13px] font-bold">{a.user.full_name}</b>
                {a.user.id === meId && <Pill tone="gray">You</Pill>}
              </div>
              <div className="truncate text-[11.5px] text-mut">
                {a.email ?? "—"} · since {shortDate(a.created_at)}
              </div>
            </div>
            {a.role === "owner" ? (
              <Pill tone="warn">
                <PiCrownFill size={11} /> Owner
              </Pill>
            ) : (
              <Pill tone="info">Admin</Pill>
            )}
            {isOwner && a.role === "admin" && a.user.id !== meId && (
              <button aria-label={`Remove ${a.user.full_name}`} disabled={busy} onClick={() => remove(a)} className="grid h-8 w-8 place-items-center rounded-lg text-neg hover:bg-negbg">
                <PiTrashBold size={15} />
              </button>
            )}
          </li>
        ))}
      </ul>
      {isOwner ? (
        <form
          className="mt-4 flex flex-col gap-2 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            if (email.includes("@")) add();
          }}
        >
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Their Google email"
            className="h-11 w-full min-w-0 rounded-xl border border-line bg-soft px-3 text-[13px] outline-none focus:border-acc sm:flex-1"
          />
          <Button type="submit" disabled={!email.includes("@") || busy}>
            <PiUserPlusBold size={15} /> Add admin
          </Button>
        </form>
      ) : (
        <p className="mt-3 text-[12px] text-mut">Only an owner can add or remove admins.</p>
      )}
    </div>
  );
}
