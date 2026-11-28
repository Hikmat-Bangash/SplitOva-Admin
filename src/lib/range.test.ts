import { describe, expect, it } from "vitest";
import { rangeToDates } from "./range";

const now = new Date("2026-11-28T12:00:00Z"); // 5 pm in Pakistan

describe("rangeToDates", () => {
  it("7d starts at Pakistan midnight six days back, so the chart has 7 days", () => {
    const r = rangeToDates("7d", now);
    expect(r.from.toISOString()).toBe("2026-11-21T19:00:00.000Z");
    expect(r.to.toISOString()).toBe(now.toISOString());
    expect(r.prevFrom.toISOString()).toBe("2026-11-14T19:00:00.000Z");
  });
  it("30d", () => {
    expect(rangeToDates("30d", now).from.toISOString()).toBe("2026-10-29T19:00:00.000Z");
  });
  it("all starts at the launch year", () => {
    const r = rangeToDates("all", now);
    expect(r.from.toISOString()).toBe("2025-12-31T19:00:00.000Z");
    expect(r.prevFrom.toISOString()).toBe(r.from.toISOString());
  });
});
