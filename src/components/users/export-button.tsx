"use client";

import { useState } from "react";
import { PiDownloadSimpleBold } from "react-icons/pi";
import { toast } from "sonner";
import { buttonClass } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

/** Downloads the CSV in the background so the button can show a spinner. */
export function ExportButton({ href, className }: { href: string; className?: string }) {
  const [busy, setBusy] = useState(false);

  async function download() {
    setBusy(true);
    try {
      const res = await fetch(href);
      if (!res.ok || !res.headers.get("content-type")?.includes("text/csv")) throw new Error("The server didn't send a CSV.");
      const name = /filename="([^"]+)"/.exec(res.headers.get("content-disposition") ?? "")?.[1] ?? "splitova-users.csv";
      const url = URL.createObjectURL(await res.blob());
      const a = Object.assign(document.createElement("a"), { href: url, download: name });
      a.click();
      URL.revokeObjectURL(url);
      toast.success("CSV downloaded", { description: name });
    } catch (e) {
      toast.error("Couldn't export", { description: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" onClick={download} disabled={busy} aria-busy={busy || undefined} className={buttonClass({ variant: "outline", className })}>
      {busy ? <Spinner size={16} /> : <PiDownloadSimpleBold size={16} />}
      <span className="hidden lg:inline">{busy ? "Exporting…" : "Export CSV"}</span>
    </button>
  );
}
