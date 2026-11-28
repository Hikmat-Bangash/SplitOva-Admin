import Link from "next/link";
import { PiArrowRightBold, PiCheckCircleFill, PiHourglassMediumFill, PiXCircleFill } from "react-icons/pi";
import { Avatar } from "@/components/ui/avatar";
import { Pill } from "@/components/ui/pill";
import { CategoryIcon, category } from "@/lib/categories";
import { rs, shortDate } from "@/lib/format";
import type { ExpenseRow, SettlementRow, SettlementStatus, Who } from "@/lib/types";

const first = (w: Who | null) => (w ? w.full_name.split(" ")[0] : "Someone");

export function ExpenseLine({ e, showGroup = true }: { e: ExpenseRow; showGroup?: boolean }) {
  return (
    <li className="flex items-center gap-3 py-2.5">
      <CategoryIcon cat={e.category} size={36} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[12.5px] font-bold">{e.title}</div>
        <div className="truncate text-[11px] text-mut">
          {first(e.paid_by)} paid · {e.people} people · {shortDate(e.spent_at)}
          {showGroup && (
            <>
              {" · "}
              <Link href={`/groups/${e.group.id}`} className="font-semibold text-acc">
                {e.group.name}
              </Link>
            </>
          )}
        </div>
      </div>
      <div className="text-right">
        <div className="text-[12.5px] font-extrabold tabular">{rs(Number(e.amount))}</div>
        <div className="text-[10.5px] text-mut">{category(e.category).label}</div>
      </div>
    </li>
  );
}

const STATUS: Record<SettlementStatus, { tone: "ok" | "warn" | "bad"; label: string; Icon: typeof PiCheckCircleFill }> = {
  confirmed: { tone: "ok", label: "Confirmed", Icon: PiCheckCircleFill },
  pending: { tone: "warn", label: "Waiting", Icon: PiHourglassMediumFill },
  rejected: { tone: "bad", label: "Not received", Icon: PiXCircleFill },
};

export function PaymentStatusPill({ status }: { status: SettlementStatus }) {
  const s = STATUS[status];
  return (
    <Pill tone={s.tone}>
      <s.Icon size={12} />
      {s.label}
    </Pill>
  );
}

export function SettlementLine({ s, showGroup = true }: { s: SettlementRow; showGroup?: boolean }) {
  return (
    <li className="flex items-center gap-3 py-2.5">
      <div className="flex shrink-0 items-center">
        <Avatar user={s.from} size={30} />
        <PiArrowRightBold size={11} className="mx-0.5 text-mut" />
        <Avatar user={s.to} size={30} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[12.5px] font-bold">
          {first(s.from)} → {first(s.to)}
        </div>
        <div className="truncate text-[11px] text-mut">
          {shortDate(s.created_at)}
          {s.note && ` · “${s.note}”`}
          {showGroup && (
            <>
              {" · "}
              <Link href={`/groups/${s.group.id}`} className="font-semibold text-acc">
                {s.group.name}
              </Link>
            </>
          )}
        </div>
      </div>
      <div className="flex flex-col items-end gap-1">
        <span className="text-[12.5px] font-extrabold tabular">{rs(Number(s.amount))}</span>
        <PaymentStatusPill status={s.status} />
      </div>
    </li>
  );
}

/** "Will get Rs 1,250" / "Gives Rs 820" / "All clear" */
export function Balance({ net, className = "" }: { net: number; className?: string }) {
  const n = Number(net);
  if (!n) return <span className={`text-mut ${className}`}>All clear</span>;
  return n > 0 ? (
    <span className={`text-pos ${className}`}>Will get {rs(n)}</span>
  ) : (
    <span className={`text-neg ${className}`}>Gives {rs(-n)}</span>
  );
}
