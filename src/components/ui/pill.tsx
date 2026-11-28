import type { ReactNode } from "react";
import { PiCheckCircleFill, PiProhibitFill, PiUserCircleDashedFill, PiUserMinusFill } from "react-icons/pi";
import { STATUS_LABEL, type UserStatus } from "@/lib/status";
import { cn } from "./cn";

export type PillTone = "ok" | "bad" | "warn" | "gray" | "info";

const TONES: Record<PillTone, string> = {
  ok: "bg-okbg text-pos",
  bad: "bg-negbg text-neg",
  warn: "bg-warnbg text-warn",
  gray: "bg-chip text-mut",
  info: "bg-sel text-acc",
};

export function Pill({ tone = "gray", children, className }: { tone?: PillTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-[3px] text-[10.5px] font-bold",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const STATUS_TONE: Record<UserStatus, PillTone> = { active: "ok", blocked: "bad", deleted: "gray", no_group: "warn" };
const STATUS_ICON = {
  active: PiCheckCircleFill,
  blocked: PiProhibitFill,
  deleted: PiUserMinusFill,
  no_group: PiUserCircleDashedFill,
} as const;

export function StatusPill({ status, className }: { status: UserStatus; className?: string }) {
  const Icon = STATUS_ICON[status];
  return (
    <Pill tone={STATUS_TONE[status]} className={className}>
      <Icon size={12} />
      {STATUS_LABEL[status]}
    </Pill>
  );
}
