import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";
import { Spinner } from "./spinner";

export type ButtonVariant = "primary" | "ghost" | "danger" | "dangerOutline" | "amber" | "outline";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-btn text-btntx shadow-[0_8px_20px_rgba(15,118,110,.18)]",
  ghost: "bg-chip text-tx",
  danger: "bg-neg text-white",
  dangerOutline: "bg-transparent text-neg ring-[1.5px] ring-inset ring-neg",
  amber: "bg-amber text-stone-900",
  outline: "bg-card text-tx ring-1 ring-inset ring-line",
};

const SIZES = { sm: "h-9 px-3 text-[12px] rounded-xl", md: "h-11 px-4 text-[13px] rounded-2xl" } as const;

type Common = { variant?: ButtonVariant; size?: keyof typeof SIZES; className?: string; children: ReactNode };

export function buttonClass({ variant = "primary", size = "md", className }: Omit<Common, "children">) {
  return cn(
    "relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-extrabold transition active:scale-[.98] disabled:opacity-45 aria-busy:cursor-wait aria-busy:opacity-100",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

/** `loading` shows a spinner in place of the label (same width, so nothing jumps) and blocks clicks. */
export function Button({
  variant,
  size,
  className,
  children,
  loading = false,
  disabled,
  ...rest
}: Common & ComponentProps<"button"> & { loading?: boolean }) {
  return (
    <button
      type="button"
      className={buttonClass({ variant, size, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      <span className={cn("inline-flex items-center gap-2", loading && "opacity-0")}>{children}</span>
      {loading && (
        <span className="absolute inset-0 grid place-items-center">
          <Spinner size={size === "sm" ? 15 : 18} />
        </span>
      )}
    </button>
  );
}

export function ButtonLink({ variant, size, className, children, ...rest }: Common & ComponentProps<typeof Link>) {
  return (
    <Link className={buttonClass({ variant, size, className })} {...rest}>
      {children}
    </Link>
  );
}
