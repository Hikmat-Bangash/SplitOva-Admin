import type { Metadata } from "next";
import Link from "next/link";
import type { IconType } from "react-icons";
import {
  PiLightbulbFilamentFill,
  PiLockKeyOpenFill,
  PiMegaphoneFill,
  PiPaperPlaneTiltFill,
  PiProhibitFill,
  PiShieldCheckFill,
  PiUserGearFill,
  PiUserMinusFill,
} from "react-icons/pi";
import { PageBody, PageHeader } from "@/components/shell/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { Empty } from "@/components/ui/empty";
import { Pager } from "@/components/ui/pager";
import { getAudit } from "@/lib/data/queries";
import { dateTime, fullDate } from "@/lib/format";
import type { AuditAction, AuditRow } from "@/lib/types";

export const metadata: Metadata = { title: "Audit log" };

const ACTIONS: Record<AuditAction, { label: string; Icon: IconType; tone: string }> = {
  block: { label: "Blocked", Icon: PiProhibitFill, tone: "bg-warnbg text-warn" },
  unblock: { label: "Unblocked", Icon: PiLockKeyOpenFill, tone: "bg-okbg text-pos" },
  delete: { label: "Deleted account", Icon: PiUserMinusFill, tone: "bg-negbg text-neg" },
  message: { label: "Sent a message", Icon: PiPaperPlaneTiltFill, tone: "bg-sel text-acc" },
  announcement: { label: "Announcement", Icon: PiMegaphoneFill, tone: "bg-sel text-acc" },
  feedback_status: { label: "Updated a request", Icon: PiLightbulbFilamentFill, tone: "bg-warnbg text-warn" },
  admin_add: { label: "Added an admin", Icon: PiUserGearFill, tone: "bg-sel text-acc" },
  admin_remove: { label: "Removed an admin", Icon: PiUserGearFill, tone: "bg-negbg text-neg" },
};

export default async function AuditPage({ searchParams }: PageProps<"/audit">) {
  const sp = await searchParams;
  const action = typeof sp.action === "string" && sp.action in ACTIONS ? (sp.action as AuditAction) : null;
  const page = Math.max(1, Number(sp.page) || 1);
  const data = await getAudit(action, page);

  return (
    <>
      <PageHeader title="Audit log" sub="Every admin action. It can't be edited or deleted." />
      <PageBody>
        <div className="-mx-4 mb-3 flex gap-1.5 overflow-x-auto px-4 pb-1 no-scrollbar lg:mx-0 lg:flex-wrap lg:px-0">
          <Chip href="/audit" on={!action}>
            Everything
          </Chip>
          {(Object.keys(ACTIONS) as AuditAction[]).map((a) => (
            <Chip key={a} href={`/audit?action=${a}`} on={action === a}>
              {ACTIONS[a].label}
            </Chip>
          ))}
        </div>
        <Card>
          {data.rows.length === 0 ? (
            <Empty icon={PiShieldCheckFill} title="Nothing logged yet" body="Blocks, deletes, messages and request updates show up here." />
          ) : (
            <ul className="divide-y divide-line">
              {data.rows.map((r) => (
                <Line key={r.id} r={r} />
              ))}
            </ul>
          )}
        </Card>
        <Pager page={page} pageSize={40} total={data.total} href={(p) => `/audit?${action ? `action=${action}&` : ""}page=${p}`} />
      </PageBody>
    </>
  );
}

function Chip({ href, on, children }: { href: string; on: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        "shrink-0 rounded-xl border px-3 py-1.5 text-[12px] font-bold",
        on ? "border-acc bg-acc text-btntx" : "border-line bg-card text-mut hover:text-tx",
      )}
    >
      {children}
    </Link>
  );
}

function Line({ r }: { r: AuditRow }) {
  const a = ACTIONS[r.action];
  const d = r.details;
  const extra =
    r.action === "block"
      ? d.until
        ? `until ${fullDate(String(d.until))}`
        : "until unblocked"
      : r.action === "delete" && d.previous_name
        ? `was “${String(d.previous_name)}”`
        : r.action === "feedback_status"
          ? `“${String(d.title ?? "")}” ${String(d.from)} → ${String(d.to)}${d.notified ? " · person told" : ""}`
          : r.action === "announcement"
            ? `“${String(d.title ?? "")}” to ${String(d.sent ?? 0)} people`
            : r.action === "message"
              ? `“${String(d.title ?? "")}”`
              : null;
  return (
    <li className="flex gap-3 py-3">
      <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", a.tone)}>
        <a.Icon size={17} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] leading-snug">
          <b className="font-bold">{r.admin?.full_name ?? "An admin"}</b> · {a.label}
          {r.target && (
            <>
              {" "}
              <Link href={`/users/${r.target.id}`} className="inline-flex items-center gap-1 font-bold text-acc">
                <Avatar user={r.target} size={16} /> {r.target.full_name}
              </Link>
            </>
          )}
        </p>
        {(extra || r.reason) && (
          <p className="mt-0.5 text-[12px] text-mut">
            {extra}
            {extra && r.reason && " · "}
            {r.reason && <>Reason: “{r.reason}”</>}
          </p>
        )}
        <p className="mt-0.5 text-[10.5px] text-mut sm:hidden">{dateTime(r.created_at)}</p>
      </div>
      <span className="hidden shrink-0 text-right text-[11px] text-mut sm:block">{dateTime(r.created_at)}</span>
    </li>
  );
}
