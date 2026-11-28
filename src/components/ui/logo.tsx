"use client";

import { motion } from "motion/react";
import { useId } from "react";

/**
 * The mark is an equals sign ("barabar") made of two arrows: one going out
 * (you give) and one coming back (you get). Give and get meet as equal.
 */
export function LogoMark({ size = 28, animate = false }: { size?: number; animate?: boolean }) {
  const give = "M17 24.5H44.5M37.5 17.5l7 7-7 7";
  const get = "M47 39.5H19.5M26.5 32.5l-7 7 7 7";
  const gid = `hb-tile-${useId().replace(/:/g, "")}`;
  const stroke = { strokeWidth: 5.5, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--logo)" />
          <stop offset="1" stopColor="var(--logo2)" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="19" fill={`url(#${gid})`} />
      <rect x="1" y="1" width="62" height="62" rx="18" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1" />
      {animate ? (
        <>
          <motion.path
            d={give}
            stroke="var(--logoink)"
            {...stroke}
            initial={{ x: -10, opacity: 0, pathLength: 0 }}
            animate={{ x: 0, opacity: 1, pathLength: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          />
          <motion.path
            d={get}
            stroke="var(--logoink2)"
            {...stroke}
            initial={{ x: 10, opacity: 0, pathLength: 0 }}
            animate={{ x: 0, opacity: 1, pathLength: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.35 }}
          />
        </>
      ) : (
        <>
          <path d={give} stroke="var(--logoink)" {...stroke} />
          <path d={get} stroke="var(--logoink2)" {...stroke} />
        </>
      )}
    </svg>
  );
}
