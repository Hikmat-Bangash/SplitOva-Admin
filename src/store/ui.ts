import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { RangeKey } from "@/lib/range";

export type ConfirmTone = "warn" | "danger" | "ok" | "info";

export type ConfirmRequest = {
  tone: ConfirmTone;
  title: string;
  body?: ReactNode;
  confirmLabel: string;
  /** The admin must type this exact text before the button turns on (e.g. "DELETE"). */
  typeToConfirm?: string;
  icon?: IconType;
  /**
   * Runs when the admin confirms. The box stays open with a spinner until it finishes;
   * return false to keep the box open (e.g. the action failed and a toast explained why).
   */
  action?: () => Promise<boolean>;
};

type UiState = {
  /** Last dashboard range the admin picked. */
  range: RangeKey;
  setRange: (r: RangeKey) => void;
  moreOpen: boolean;
  setMoreOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  /** The confirm box currently on screen. */
  confirm: ConfirmRequest | null;
  /** True while the confirmed action is running. */
  confirmBusy: boolean;
  setConfirmBusy: (busy: boolean) => void;
  /** Ask a yes/no question in the confirm box. Resolves true only if the admin confirms. */
  ask: (req: ConfirmRequest) => Promise<boolean>;
  resolveConfirm: (ok: boolean) => void;
};

let pending: ((ok: boolean) => void) | null = null;

export const useUi = create<UiState>()(
  persist(
    (set) => ({
      range: "30d",
      setRange: (range) => set({ range }),
      moreOpen: false,
      setMoreOpen: (moreOpen) => set({ moreOpen }),
      searchOpen: false,
      setSearchOpen: (searchOpen) => set({ searchOpen }),
      confirm: null,
      confirmBusy: false,
      setConfirmBusy: (confirmBusy) => set({ confirmBusy }),
      ask: (req) =>
        new Promise<boolean>((resolve) => {
          pending?.(false);
          pending = resolve;
          set({ confirm: req });
        }),
      resolveConfirm: (ok) => {
        const done = pending;
        pending = null;
        set({ confirm: null, confirmBusy: false });
        done?.(ok);
      },
    }),
    {
      name: "hisaab-admin-ui",
      storage: createJSONStorage(() => (typeof window === "undefined" ? undefinedStorage : localStorage)),
      partialize: (s) => ({ range: s.range }),
    },
  ),
);

const undefinedStorage: Storage = {
  length: 0,
  clear: () => undefined,
  getItem: () => null,
  key: () => null,
  removeItem: () => undefined,
  setItem: () => undefined,
};
