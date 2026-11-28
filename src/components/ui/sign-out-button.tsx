"use client";

import { useState, type ReactNode } from "react";
import { PiSignOutBold } from "react-icons/pi";
import { cn } from "./cn";
import { Spinner } from "./spinner";

/** Posts to /auth/signout and shows a spinner while the browser leaves. */
export function SignOutButton({ className, children, iconSize = 15 }: { className?: string; children?: ReactNode; iconSize?: number }) {
  const [busy, setBusy] = useState(false);
  return (
    <form action="/auth/signout" method="post" onSubmit={() => setBusy(true)} className="contents">
      <button
        type="submit"
        disabled={busy}
        aria-busy={busy || undefined}
        aria-label={children ? undefined : "Sign out"}
        title="Sign out"
        className={cn("disabled:cursor-wait", className)}
      >
        {busy ? <Spinner size={iconSize} /> : <PiSignOutBold size={iconSize} />}
        {children}
      </button>
    </form>
  );
}
