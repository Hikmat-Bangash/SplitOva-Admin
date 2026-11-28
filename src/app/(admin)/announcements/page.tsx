import type { Metadata } from "next";
import { PiMegaphoneFill, PiPaperPlaneTiltFill } from "react-icons/pi";
import { Composer } from "@/components/announcements/composer";
import { PageBody, PageHeader } from "@/components/shell/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardHeader } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { getAudit, getUsers } from "@/lib/data/queries";
import { dateTime, plural } from "@/lib/format";

export const metadata: Metadata = { title: "Announcements" };

export default async function AnnouncementsPage() {
  const [users, all, one] = await Promise.all([getUsers({ limit: 1 }), getAudit("announcement"), getAudit("message")]);
  const reach = users.counts.all - users.counts.deleted;
  const sent = [...all.rows, ...one.rows].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 30);

  return (
    <>
      <PageHeader title="Announcements" sub="Send an in-app message to everyone, or to one person" />
      <PageBody>
        <Composer reach={reach} />
        <Card className="mt-3.5">
          <CardHeader title="Sent before" sub="Latest 30 announcements and messages" />
          {sent.length === 0 ? (
            <Empty icon={PiMegaphoneFill} title="Nothing sent yet" body="Your first announcement will show up here." className="py-6" />
          ) : (
            <ul className="divide-y divide-line">
              {sent.map((r) => (
                <li key={r.id} className="flex gap-3 py-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sel text-acc">
                    {r.action === "announcement" ? <PiMegaphoneFill size={17} /> : <PiPaperPlaneTiltFill size={16} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <b className="block text-[13px] font-bold">{String(r.details.title ?? "")}</b>
                    {r.details.body ? <p className="text-[12px] text-mut">{String(r.details.body)}</p> : null}
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-mut">
                      {r.action === "announcement" ? (
                        <>To everyone · {plural(Number(r.details.sent ?? 0), "person", "people")}</>
                      ) : (
                        <>
                          To <Avatar user={r.target ?? null} size={14} /> {r.target?.full_name ?? "someone"}
                        </>
                      )}
                      <span>· by {r.admin?.full_name ?? "an admin"} · {dateTime(r.created_at)}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </PageBody>
    </>
  );
}
