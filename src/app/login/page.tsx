import type { Metadata } from "next";
import { PiChartLineUpFill, PiLightbulbFilamentFill, PiShieldCheckFill, PiUsersThreeFill } from "react-icons/pi";
import { BrandName } from "@/components/shell/brand";
import { LogoMark } from "@/components/ui/logo";
import { GoogleButton } from "./google-button";

export const metadata: Metadata = { title: "Sign in" };

const ERRORS: Record<string, string> = {
  not_admin: "This Google account is not an admin. Sign in with the owner's account.",
  auth: "Sign-in didn't finish. Please try again.",
  setup: "The console isn't set up yet. Add SUPABASE_SERVICE_ROLE_KEY to .env.local and restart the server.",
};

const POINTS = [
  { Icon: PiChartLineUpFill, text: "Growth, money and activity at a glance" },
  { Icon: PiUsersThreeFill, text: "Every person, group and payment in one place" },
  { Icon: PiLightbulbFilamentFill, text: "Feature requests and feedback from the app" },
  { Icon: PiShieldCheckFill, text: "Block or remove accounts, with every action logged" },
];

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const error = typeof sp.error === "string" ? (ERRORS[sp.error] ?? ERRORS.auth) : null;

  return (
    <main className="bg-side relative flex min-h-dvh items-center justify-center overflow-hidden px-5 py-10">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#f59e0b]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-white/10 blur-3xl" />

      <div className="relative grid w-full max-w-[960px] items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
        <section className="hidden text-hdtx lg:block">
          <p className="text-[12px] font-bold uppercase tracking-[0.22em] text-[#fbbf24]">Owner console</p>
          <h1 className="mt-3 text-[40px] font-extrabold leading-[1.1] tracking-tight">
            Everything about <BrandName />, in one place.
          </h1>
          <ul className="mt-8 space-y-4">
            {POINTS.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-[15px] font-semibold opacity-90">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/12 ring-1 ring-white/15">
                  <Icon size={20} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto w-full max-w-[400px] rounded-[28px] bg-card p-7 text-tx shadow-[0_30px_70px_rgba(0,0,0,.28)] sm:p-9">
          <div className="flex items-center gap-3">
            <LogoMark size={52} animate />
            <div>
              <div className="text-[20px] font-extrabold tracking-tight">
                <BrandName surface="plain" suffix="Admin" />
              </div>
              <div className="mt-0.5 text-[13px] font-semibold text-mut">Owner console</div>
            </div>
          </div>
          <h2 className="mt-7 text-[22px] font-extrabold tracking-tight">Welcome back</h2>
          <p className="mt-1 text-[13.5px] leading-relaxed text-mut">
            Sign in with the Google account you use as the owner.
          </p>

          {error && (
            <div role="alert" className="mt-5 rounded-2xl bg-negbg px-4 py-3 text-[12.5px] font-semibold text-neg">
              {error}
            </div>
          )}

          <GoogleButton />

          <p className="mt-6 flex items-center gap-2 text-[11.5px] text-mut">
            <PiShieldCheckFill size={14} className="shrink-0 text-acc" />
            Only admins can open this console. Every action is saved in the audit log.
          </p>
        </section>
      </div>
    </main>
  );
}
