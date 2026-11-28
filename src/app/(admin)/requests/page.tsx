import type { Metadata } from "next";
import { PiCheckCircleFill, PiFireFill, PiLightbulbFilamentFill, PiRocketLaunchFill } from "react-icons/pi";
import { RequestsBoard } from "@/components/requests/requests-board";
import { PageBody, PageHeader } from "@/components/shell/page-header";
import { Card } from "@/components/ui/card";
import { getFeedback } from "@/lib/data/queries";

export const metadata: Metadata = { title: "Feature requests" };

export default async function RequestsPage({ searchParams }: PageProps<"/requests">) {
  const sp = await searchParams;
  const items = await getFeedback("feature");
  const open = items.filter((i) => i.status !== "done");
  const stats = [
    { Icon: PiLightbulbFilamentFill, label: "Open requests", value: open.length, tone: "bg-warnbg text-warn" },
    { Icon: PiFireFill, label: "Must-haves open", value: open.filter((i) => i.priority === "must").length, tone: "bg-negbg text-neg" },
    { Icon: PiRocketLaunchFill, label: "Planned", value: items.filter((i) => i.status === "planned").length, tone: "bg-sel text-acc" },
    { Icon: PiCheckCircleFill, label: "Shipped", value: items.filter((i) => i.status === "done").length, tone: "bg-okbg text-pos" },
  ];

  return (
    <>
      <PageHeader
        title="Feature requests"
        sub="Ideas people sent with “Request a feature”"
        hero={
          <div className="mt-4 grid grid-cols-4 gap-1.5">
            {stats.map((s) => (
              <div key={s.label} className="rounded-2xl bg-white/12 px-2 py-2 text-center">
                <div className="text-[17px] font-extrabold">{s.value}</div>
                <div className="text-[9.5px] font-bold leading-tight opacity-80">{s.label}</div>
              </div>
            ))}
          </div>
        }
      />
      <PageBody>
        <div className="mb-4 hidden grid-cols-4 gap-3 lg:grid">
          {stats.map((s) => (
            <Card key={s.label} className="flex items-center gap-3 p-4">
              <span className={`grid h-10 w-10 place-items-center rounded-xl ${s.tone}`}>
                <s.Icon size={19} />
              </span>
              <div>
                <div className="text-[22px] font-extrabold leading-none tracking-tight">{s.value}</div>
                <div className="mt-1 text-[11.5px] font-bold text-mut">{s.label}</div>
              </div>
            </Card>
          ))}
        </div>
        <RequestsBoard items={items} openId={typeof sp.open === "string" ? sp.open : null} />
      </PageBody>
    </>
  );
}
