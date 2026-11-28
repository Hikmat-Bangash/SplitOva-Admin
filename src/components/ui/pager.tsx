import Link from "next/link";
import { PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";
import { cn } from "./cn";

/** Prev / next with "Showing 1–25 of 42". `href(page)` builds each link. */
export function Pager({ page, pageSize, total, href }: { page: number; pageSize: number; total: number; href: (p: number) => string }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total === 0) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const btn = "grid h-9 w-9 place-items-center rounded-xl border border-line bg-card";
  return (
    <div className="flex items-center justify-between pt-4 text-[12px] text-mut">
      <span>
        Showing {from}–{to} of {total.toLocaleString("en-IN")}
      </span>
      {pages > 1 && (
        <div className="flex items-center gap-1.5">
          {page > 1 ? (
            <Link aria-label="Previous page" href={href(page - 1)} className={btn}>
              <PiCaretLeftBold size={13} />
            </Link>
          ) : (
            <span className={cn(btn, "opacity-40")}>
              <PiCaretLeftBold size={13} />
            </span>
          )}
          <span className="px-2 font-bold text-tx">
            {page} / {pages}
          </span>
          {page < pages ? (
            <Link aria-label="Next page" href={href(page + 1)} className={btn}>
              <PiCaretRightBold size={13} />
            </Link>
          ) : (
            <span className={cn(btn, "opacity-40")}>
              <PiCaretRightBold size={13} />
            </span>
          )}
        </div>
      )}
    </div>
  );
}
