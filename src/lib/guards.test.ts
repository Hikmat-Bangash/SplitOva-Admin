import { describe, expect, it } from "vitest";
import { assertCanActOn, blockUntil } from "./guards";

describe("assertCanActOn", () => {
  it("refuses your own account", () => {
    expect(() => assertCanActOn("a", "a", false)).toThrow("You can't do this to your own account.");
  });
  it("refuses another admin", () => {
    expect(() => assertCanActOn("a", "b", true)).toThrow("You can't block or delete another admin.");
  });
  it("allows a normal person", () => {
    expect(() => assertCanActOn("a", "b", false)).not.toThrow();
  });
});

describe("blockUntil", () => {
  const now = new Date("2026-11-28T12:00:00Z");
  it("1 day", () => expect(blockUntil("1d", now)?.toISOString()).toBe("2026-11-29T12:00:00.000Z"));
  it("7 days", () => expect(blockUntil("7d", now)?.toISOString()).toBe("2026-12-05T12:00:00.000Z"));
  it("30 days", () => expect(blockUntil("30d", now)?.toISOString()).toBe("2026-12-28T12:00:00.000Z"));
  it("forever has no end date", () => expect(blockUntil("forever", now)).toBeNull());
});
