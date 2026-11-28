"use client";

import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { createClient } from "@/lib/supabase/client";

export function GoogleButton() {
  const [busy, setBusy] = useState(false);

  async function signIn() {
    setBusy(true);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { prompt: "select_account" },
      },
    });
    if (error) {
      setBusy(false);
      toast.error("Couldn't start Google sign-in", { description: error.message });
    }
  }

  return (
    <button
      type="button"
      onClick={signIn}
      disabled={busy}
      aria-busy={busy || undefined}
      className="mt-6 flex h-[52px] w-full items-center justify-center gap-3 rounded-2xl bg-btn text-[14.5px] font-extrabold text-btntx shadow-[0_12px_26px_rgba(15,118,110,.28)] transition hover:-translate-y-px active:scale-[.98] disabled:cursor-wait disabled:opacity-80"
    >
      <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-[#0f766e]">
        {busy ? <Spinner size={16} /> : <FcGoogle size={18} />}
      </span>
      {busy ? "Opening Google…" : "Continue with Google"}
    </button>
  );
}
