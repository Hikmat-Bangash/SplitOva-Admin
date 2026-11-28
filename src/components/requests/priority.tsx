import { PiFireFill, PiFlagFill, PiSparkleFill } from "react-icons/pi";
import { Pill } from "@/components/ui/pill";
import type { Priority } from "@/lib/types";

export const PRIORITY: Record<Priority, { label: string; tone: "bad" | "warn" | "gray"; Icon: typeof PiFireFill; rank: number }> = {
  must: { label: "Must have", tone: "bad", Icon: PiFireFill, rank: 0 },
  important: { label: "Important", tone: "warn", Icon: PiFlagFill, rank: 1 },
  nice: { label: "Nice to have", tone: "gray", Icon: PiSparkleFill, rank: 2 },
};

export function PriorityPill({ p }: { p: Priority }) {
  const x = PRIORITY[p];
  return (
    <Pill tone={x.tone}>
      <x.Icon size={11} />
      {x.label}
    </Pill>
  );
}
