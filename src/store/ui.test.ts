import { beforeEach, describe, expect, it } from "vitest";
import { useUi } from "./ui";

beforeEach(() => useUi.getState().resolveConfirm(false));

describe("confirm flow", () => {
  it("resolves true when the admin confirms, and closes the box", async () => {
    const answer = useUi.getState().ask({ tone: "danger", title: "Delete?", confirmLabel: "Delete" });
    expect(useUi.getState().confirm?.title).toBe("Delete?");
    useUi.getState().resolveConfirm(true);
    await expect(answer).resolves.toBe(true);
    expect(useUi.getState().confirm).toBeNull();
  });

  it("resolves false when the admin cancels", async () => {
    const answer = useUi.getState().ask({ tone: "warn", title: "Block?", confirmLabel: "Block" });
    useUi.getState().resolveConfirm(false);
    await expect(answer).resolves.toBe(false);
  });

  it("a second question cancels the first one", async () => {
    const first = useUi.getState().ask({ tone: "ok", title: "One", confirmLabel: "Yes" });
    const second = useUi.getState().ask({ tone: "ok", title: "Two", confirmLabel: "Yes" });
    await expect(first).resolves.toBe(false);
    useUi.getState().resolveConfirm(true);
    await expect(second).resolves.toBe(true);
  });
});

describe("range", () => {
  it("remembers the chosen range", () => {
    useUi.getState().setRange("90d");
    expect(useUi.getState().range).toBe("90d");
  });
});
