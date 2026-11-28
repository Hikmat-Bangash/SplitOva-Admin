import type { Metadata } from "next";
import { PiArrowSquareOutBold, PiCheckCircleFill, PiSignOutBold, PiWarningCircleFill } from "react-icons/pi";
import { PageBody, PageHeader } from "@/components/shell/page-header";
import { Admins } from "@/components/settings/admins";
import { ThemePicker } from "@/components/settings/theme-picker";
import { buttonClass } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { parseAdminEmails } from "@/lib/auth/admins";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getAdmins } from "@/lib/data/queries";
import { DEMO, MAIN_APP_URL } from "@/lib/env";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const [admin, admins] = await Promise.all([requireAdmin(), getAdmins()]);
  const checks = [
    { ok: !!process.env.SUPABASE_SERVICE_ROLE_KEY, label: "Service-role key is set (server only)" },
    { ok: parseAdminEmails(process.env.SUPER_ADMIN_EMAILS).length > 0, label: "At least one owner email in SUPER_ADMIN_EMAILS" },
    { ok: !DEMO, label: "Showing real data (sample-data mode is off)" },
  ];

  return (
    <>
      <PageHeader title="Settings" sub="Admins, look and setup" />
      <PageBody>
        <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-[1.4fr_1fr]">
          <Card>
            <CardHeader title="Admins" sub="People who can open this console" />
            <Admins rows={admins} meId={admin.id} isOwner={admin.role === "owner"} />
          </Card>
          <div className="space-y-3.5">
            <Card>
              <CardHeader title="Look" sub="Same themes as the app" />
              <ThemePicker />
            </Card>
            <Card>
              <CardHeader title="Setup" sub="Things the console needs to work" />
              <ul className="space-y-2">
                {checks.map((c) => (
                  <li key={c.label} className="flex items-center gap-2 text-[12.5px] font-semibold">
                    {c.ok ? <PiCheckCircleFill size={17} className="text-pos" /> : <PiWarningCircleFill size={17} className="text-warn" />}
                    {c.label}
                  </li>
                ))}
              </ul>
            </Card>
            <Card>
              <div className="flex flex-col gap-2 sm:flex-row">
                <a href={MAIN_APP_URL} target="_blank" rel="noopener noreferrer" className={buttonClass({ variant: "outline", className: "sm:flex-1" })}>
                  <PiArrowSquareOutBold size={15} /> Open Hisaab Barabar
                </a>
                <form action="/auth/signout" method="post" className="sm:flex-1">
                  <button className={buttonClass({ variant: "ghost", className: "w-full text-neg" })}>
                    <PiSignOutBold size={15} /> Sign out
                  </button>
                </form>
              </div>
            </Card>
          </div>
        </div>
      </PageBody>
    </>
  );
}
