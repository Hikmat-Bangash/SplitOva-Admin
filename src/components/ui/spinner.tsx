import { cn } from "./cn";

/** Ring spinner that takes the current text colour. */
export function Spinner({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg data-spinner width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden className={cn("shrink-0 animate-spin", className)}>
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeOpacity="0.22" strokeWidth="3" />
      <path d="M21.5 12a9.5 9.5 0 0 0-9.5-9.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
