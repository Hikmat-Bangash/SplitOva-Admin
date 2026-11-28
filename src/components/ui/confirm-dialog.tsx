"use client";

import { useState } from "react";
import { PiCheckCircleFill, PiInfoFill, PiShieldCheck, PiWarningFill, PiWarningOctagonFill } from "react-icons/pi";
import { useUi, type ConfirmRequest, type ConfirmTone } from "@/store/ui";
import { Button, type ButtonVariant } from "./button";
import { cn } from "./cn";
import { Modal } from "./modal";

const TONE: Record<ConfirmTone, { tile: string; button: ButtonVariant; Icon: typeof PiWarningFill }> = {
  warn: { tile: "bg-warnbg text-warn", button: "amber", Icon: PiWarningFill },
  danger: { tile: "bg-negbg text-neg", button: "danger", Icon: PiWarningOctagonFill },
  ok: { tile: "bg-okbg text-pos", button: "primary", Icon: PiCheckCircleFill },
  info: { tile: "bg-sel text-acc", button: "primary", Icon: PiInfoFill },
};

/** The one confirm box for the whole app. Open it with useUi().ask({...}). */
export function ConfirmDialog() {
  const req = useUi((s) => s.confirm);
  const resolve = useUi((s) => s.resolveConfirm);
  const busy = useUi((s) => s.confirmBusy);
  // Keep showing the last question while the box animates closed (the store is already cleared by then).
  const [shown, setShown] = useState<ConfirmRequest | null>(req);
  if (req && req !== shown) setShown(req);
  return (
    <Modal open={!!req} onClose={() => !busy && resolve(false)} label={shown?.title ?? "Confirm"}>
      {/* Keyed so the typed text resets for every new question */}
      {shown && <ConfirmBody key={shown.title + shown.confirmLabel} req={shown} />}
    </Modal>
  );
}

function ConfirmBody({ req }: { req: ConfirmRequest }) {
  const resolve = useUi((s) => s.resolveConfirm);
  const busy = useUi((s) => s.confirmBusy);
  const setBusy = useUi((s) => s.setConfirmBusy);
  const [typed, setTyped] = useState("");
  const t = TONE[req.tone];
  const Icon = req.icon ?? t.Icon;
  const locked = !!req.typeToConfirm && typed.trim() !== req.typeToConfirm;

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (locked || busy) return;
        if (!req.action) return resolve(true);
        setBusy(true);
        let ok = false;
        try {
          ok = await req.action();
        } finally {
          if (ok) resolve(true);
          else setBusy(false);
        }
      }}
    >
      <span className={cn("grid h-12 w-12 place-items-center rounded-2xl", t.tile)}>
        <Icon size={24} />
      </span>
      <h2 className="mt-4 text-[18px] font-extrabold tracking-tight">{req.title}</h2>
      {req.body && <div className="mt-2 text-[13px] leading-relaxed text-mut">{req.body}</div>}

      {req.typeToConfirm && (
        <label className="mt-5 block">
          <span className="text-[12px] font-bold">
            Type <b className="tracking-wider text-neg">{req.typeToConfirm}</b> to confirm
          </span>
          <input
            autoFocus
            disabled={busy}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            className="mt-2 h-11 w-full rounded-xl border-[1.5px] border-line bg-soft px-3 text-[14px] font-bold tracking-wider outline-none focus:border-neg"
            placeholder={req.typeToConfirm}
          />
        </label>
      )}

      <div className="mt-6 flex gap-2">
        <Button variant="ghost" className="w-[96px] shrink-0" onClick={() => resolve(false)} disabled={busy} autoFocus={!req.typeToConfirm}>
          Cancel
        </Button>
        <Button type="submit" variant={t.button} className="flex-1" disabled={locked} loading={busy}>
          {req.confirmLabel}
        </Button>
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-mut">
        <PiShieldCheck size={13} />
        {req.tone === "info" || req.tone === "ok" ? "Saved in the audit log." : "This will be saved in the audit log."}
      </p>
    </form>
  );
}
