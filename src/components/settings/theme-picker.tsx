"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { PiMoonFill, PiSunFill } from "react-icons/pi";
import { cn } from "@/components/ui/cn";

export function ThemePicker() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- next-themes only knows the theme after mount
  useEffect(() => setMounted(true), []);
  const current = mounted ? resolvedTheme : "light";
  const opts = [
    { value: "light", label: "Chai & Teal", Icon: PiSunFill, swatch: ["#fbf7f0", "#0f766e", "#f59e0b"] },
    { value: "dark", label: "Midnight Mint", Icon: PiMoonFill, swatch: ["#0b1220", "#34d399", "#131d2f"] },
  ];
  return (
    <div className="grid grid-cols-2 gap-2">
      {opts.map((o) => (
        <button
          key={o.value}
          onClick={() => setTheme(o.value)}
          className={cn(
            "rounded-2xl border-[1.5px] p-3 text-left transition",
            current === o.value ? "border-acc bg-sel" : "border-line bg-soft",
          )}
        >
          <div className="flex gap-1">
            {o.swatch.map((c) => (
              <i key={c} className="h-5 w-5 rounded-full ring-1 ring-black/10" style={{ background: c }} />
            ))}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[12.5px] font-bold">
            <o.Icon size={14} /> {o.label}
          </div>
        </button>
      ))}
    </div>
  );
}
