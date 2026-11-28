// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useUi } from "@/store/ui";
import { Button } from "./button";
import { ConfirmDialog } from "./confirm-dialog";

afterEach(() => {
  act(() => useUi.getState().resolveConfirm(false));
  cleanup();
});

describe("Button loading", () => {
  it("shows a spinner, stays disabled and is marked busy", () => {
    render(<Button loading>Save</Button>);
    const b = screen.getByRole("button", { name: /save/i });
    expect(b).toHaveProperty("disabled", true);
    expect(b.getAttribute("aria-busy")).toBe("true");
    expect(b.querySelector("[data-spinner]")).not.toBeNull();
  });
  it("has no spinner when idle", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button", { name: /save/i }).querySelector("[data-spinner]")).toBeNull();
  });
});

describe("ConfirmDialog with an action", () => {
  it("keeps the box open with a spinner until the action finishes, then closes", async () => {
    let finish!: (ok: boolean) => void;
    render(<ConfirmDialog />);
    let answer!: Promise<boolean>;
    act(() => {
      answer = useUi.getState().ask({
        tone: "warn",
        title: "Block Ali?",
        confirmLabel: "Block",
        action: () => new Promise<boolean>((r) => (finish = r)),
      });
    });
    const confirm = screen.getByRole("button", { name: /block/i });
    await act(async () => fireEvent.click(confirm));
    expect(confirm.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByRole("button", { name: /cancel/i })).toHaveProperty("disabled", true);
    expect(useUi.getState().confirm).not.toBeNull();
    await act(async () => finish(true));
    await expect(answer).resolves.toBe(true);
    expect(useUi.getState().confirm).toBeNull();
  });

  it("stays open (and usable) when the action fails", async () => {
    render(<ConfirmDialog />);
    act(() => {
      useUi.getState().ask({ tone: "danger", title: "Delete?", confirmLabel: "Delete", action: async () => false });
    });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: /delete/i })));
    expect(useUi.getState().confirm?.title).toBe("Delete?");
    expect(screen.getByRole("button", { name: /delete/i })).toHaveProperty("disabled", false);
  });
});
