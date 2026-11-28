"use client";

import { useEffect, useState } from "react";
import { loadActivity } from "@/app/actions/talk";
import type { ActivityEvent } from "@/lib/types";
import { EventLine } from "./event-line";

export function LiveDot() {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-pos">
      <i className="live-dot h-[7px] w-[7px] rounded-full bg-pos" /> Live
    </span>
  );
}

/** Refreshes every 30 seconds while the tab is visible. */
export function LiveActivity({ initial }: { initial: ActivityEvent[] }) {
  const [events, setEvents] = useState(initial);
  useEffect(() => {
    const tick = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        setEvents(await loadActivity());
      } catch {
        /* keep the last list */
      }
    };
    const t = setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, []);
  if (!events.length) return <p className="py-8 text-center text-[12.5px] text-mut">Nothing has happened yet.</p>;
  return (
    <ul className="divide-y divide-line">
      {events.slice(0, 7).map((e) => (
        <EventLine key={`${e.kind}-${e.ref}-${e.at}`} e={e} />
      ))}
    </ul>
  );
}
