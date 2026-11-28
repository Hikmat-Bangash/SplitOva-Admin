import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import {
  PiBellRingingFill,
  PiChatCenteredDotsFill,
  PiCheckCircleFill,
  PiHandCoinsFill,
  PiLightbulbFilamentFill,
  PiReceiptFill,
  PiSparkleFill,
  PiUserPlusFill,
  PiXCircleFill,
} from "react-icons/pi";
import { cn } from "@/components/ui/cn";
import { rs, timeAgo } from "@/lib/format";
import type { ActivityEvent, Who } from "@/lib/types";

const name = (w: Who | null) => <b className="font-bold">{w ? w.full_name.split(" ")[0] : "Someone"}</b>;

function describe(e: ActivityEvent): { Icon: IconType; tone: string; text: ReactNode } {
  const g = e.group ? <> in {e.group.name}</> : null;
  switch (e.kind) {
    case "expense":
      return { Icon: PiReceiptFill, tone: "bg-sel text-acc", text: <>{name(e.actor)} added “{e.title}” · {rs(e.amount ?? 0)}{g}</> };
    case "payment_confirmed":
      return { Icon: PiCheckCircleFill, tone: "bg-okbg text-pos", text: <>{name(e.target)} confirmed {rs(e.amount ?? 0)} from {name(e.actor)}</> };
    case "payment_pending":
      return { Icon: PiHandCoinsFill, tone: "bg-warnbg text-warn", text: <>{name(e.actor)} says they paid {name(e.target)} {rs(e.amount ?? 0)}</> };
    case "payment_rejected":
      return { Icon: PiXCircleFill, tone: "bg-negbg text-neg", text: <>{name(e.target)} did not receive {rs(e.amount ?? 0)} from {name(e.actor)}</> };
    case "joined":
      return { Icon: PiUserPlusFill, tone: "bg-sel text-acc", text: <>{name(e.actor)} joined {e.group?.name}</> };
    case "signup":
      return { Icon: PiSparkleFill, tone: "bg-sel text-acc", text: <>{name(e.actor)} signed up</> };
    case "feature":
      return { Icon: PiLightbulbFilamentFill, tone: "bg-warnbg text-warn", text: <>{name(e.actor)} asked for “{e.title}”</> };
    case "feedback":
      return { Icon: PiChatCenteredDotsFill, tone: "bg-sel text-acc", text: <>{name(e.actor)} sent feedback · {"★".repeat(e.rating ?? 0)}</> };
    case "reminder":
      return { Icon: PiBellRingingFill, tone: "bg-warnbg text-warn", text: <>{name(e.actor)} reminded {name(e.target)} to pay {rs(e.amount ?? 0)}</> };
  }
}

export function EventLine({ e }: { e: ActivityEvent }) {
  const d = describe(e);
  return (
    <li className="flex gap-2.5 py-2">
      <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-[10px]", d.tone)}>
        <d.Icon size={15} />
      </span>
      <div className="min-w-0">
        <p className="text-[12px] leading-snug">{d.text}</p>
        <p className="mt-0.5 text-[10.5px] text-mut">{timeAgo(e.at)}</p>
      </div>
    </li>
  );
}
