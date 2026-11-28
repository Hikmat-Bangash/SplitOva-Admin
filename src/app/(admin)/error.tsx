"use client";

import { PiArrowClockwiseBold, PiWarningCircleFill } from "react-icons/pi";
import { Button } from "@/components/ui/button";

/** Shown when a page's data can't load (for example schema.sql hasn't been run yet). */
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const missingFn = /admin_[a-z_]+|function .* does not exist|schema cache/i.test(error.message);
  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-md flex-col items-center justify-center px-6 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-3xl bg-warnbg text-warn">
        <PiWarningCircleFill size={32} />
      </span>
      <h1 className="mt-4 text-[20px] font-extrabold tracking-tight">This page couldn&apos;t load</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-mut">
        {missingFn ? (
          <>
            The database doesn&apos;t have the admin functions yet. Run <b className="text-tx">hisaab/supabase/admin-console-upgrade.sql</b> in the Supabase SQL
            Editor, then try again.
          </>
        ) : (
          "Something went wrong while loading. Check your connection and try again."
        )}
      </p>
      {error.digest && <p className="mt-2 text-[11px] text-mut">Code: {error.digest}</p>}
      <Button className="mt-6" onClick={reset}>
        <PiArrowClockwiseBold size={15} /> Try again
      </Button>
    </div>
  );
}
