/** The app mark on the teal sidebar / hero (light arrows on a glass tile). */
export function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0">
      <rect width="64" height="64" rx="19" fill="rgba(255,255,255,.15)" />
      <rect x="1" y="1" width="62" height="62" rx="18" fill="none" stroke="#fff" strokeOpacity=".25" />
      <g fill="none" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 24.5H44.5M37.5 17.5l7 7-7 7" stroke="#FFFAF0" />
        <path d="M47 39.5H19.5M26.5 32.5l-7 7 7 7" stroke="#FBBF24" />
      </g>
    </svg>
  );
}

/** "Splitova" with the saffron "ova", same wordmark as the main app. `hero` = on the teal sidebar / header. */
export function BrandName({ surface = "hero", suffix }: { surface?: "hero" | "plain"; suffix?: string }) {
  return (
    <span className="whitespace-nowrap">
      Split<span className={surface === "hero" ? "text-[#fbbf24]" : "text-[#b45309] dark:text-acc"}>ova</span>
      {suffix && <span className="opacity-90"> {suffix}</span>}
    </span>
  );
}
