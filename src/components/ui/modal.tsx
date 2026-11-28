"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { PiXBold } from "react-icons/pi";
import { cn } from "./cn";

function useLockAndEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
}

/** Centered box on desktop, bottom sheet on phones. */
export function Modal({
  open,
  onClose,
  children,
  className,
  label,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  label: string;
}) {
  useLockAndEscape(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal aria-label={label}>
          <motion.div
            className="absolute inset-0 bg-[rgba(11,18,32,.55)] backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.98 }}
            transition={{ type: "spring", damping: 28, stiffness: 340 }}
            className={cn(
              "relative max-h-[92dvh] w-full overflow-y-auto rounded-t-[26px] bg-card p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-tx shadow-[0_30px_60px_rgba(0,0,0,.35)] sm:max-w-[420px] sm:rounded-[24px]",
              className,
            )}
          >
            <div className="mx-auto -mt-2 mb-3 h-1 w-10 rounded-full bg-line sm:hidden" />
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/** Slides in from the right on desktop; full-height sheet on phones. */
export function Drawer({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useLockAndEscape(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[55] flex justify-end" role="dialog" aria-modal>
          <motion.div
            className="absolute inset-0 bg-[rgba(11,18,32,.45)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            className="relative flex h-dvh w-full max-w-[480px] flex-col bg-bg text-tx shadow-[0_0_60px_rgba(0,0,0,.3)]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-line bg-card px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))]">
              <div className="min-w-0 text-[15px] font-extrabold">{title}</div>
              <button onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-xl bg-chip text-tx">
                <PiXBold size={15} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
            {footer && (
              <div className="border-t border-line bg-card px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
