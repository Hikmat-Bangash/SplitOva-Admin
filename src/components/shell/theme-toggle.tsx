"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { PiMoonFill, PiSunFill } from "react-icons/pi";
import { cn } from "@/components/ui/cn";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- next-themes only knows the theme after mount
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";
  return (
    <button
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Switch to Chai & Teal (light)" : "Switch to Midnight Mint (dark)"}
      title={dark ? "Chai & Teal" : "Midnight Mint"}
      className={cn("grid h-10 w-10 place-items-center rounded-xl border border-line bg-card text-tx", className)}
    >
      {dark ? <PiSunFill size={17} /> : <PiMoonFill size={17} />}
    </button>
  );
}
