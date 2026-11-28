import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";

/** Shown while any admin page loads its data. */
export default function Loading() {
  return (
    <div role="status" aria-live="polite" aria-label="Loading">
      <div className="fixed inset-x-0 top-0 z-[70] h-[3px] overflow-hidden bg-acc/15">
        <div className="loadbar h-full w-1/3 rounded-full bg-gradient-to-r from-acc via-amber to-acc" />
      </div>

      {/* Phone hero */}
      <div className="bg-side px-4 pb-6 pt-[max(1.25rem,env(safe-area-inset-top))] lg:hidden">
        <div className="flex items-center justify-between">
          <div className="skeleton-hero h-6 w-32 rounded-lg" />
          <Spinner size={20} className="opacity-80" />
        </div>
        <div className="skeleton-hero mt-3 h-3.5 w-48 rounded-md" />
        <div className="skeleton-hero mt-4 h-11 w-full rounded-xl" />
      </div>

      <div className="px-4 pt-4 lg:px-0 lg:pt-0">
        {/* Desktop title */}
        <div className="mb-5 hidden items-end justify-between lg:flex">
          <div>
            <Skeleton className="h-7 w-56" />
            <Skeleton className="mt-2 h-4 w-72" />
          </div>
          <span className="flex items-center gap-2 text-[12.5px] font-bold text-acc">
            <Spinner size={16} /> Loading…
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="rounded-[20px] border border-line bg-card p-4">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="mt-3 h-6 w-24" />
              <Skeleton className="mt-3 h-2.5 w-full" />
            </div>
          ))}
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-3.5 xl:grid-cols-[1.75fr_1fr]">
          <div className="rounded-[20px] border border-line bg-card p-5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="mt-2 h-3 w-48" />
            <Skeleton className="mt-5 h-[220px] w-full rounded-2xl" />
          </div>
          <div className="rounded-[20px] border border-line bg-card p-5">
            <Skeleton className="h-4 w-40" />
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="mt-4 flex items-center gap-3">
                <Skeleton className="h-9 w-9 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-3.5 w-3/4" />
                  <Skeleton className="mt-1.5 h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
