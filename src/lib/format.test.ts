import { describe, expect, it } from "vitest";
import { initials, pctChange, rs, rsCompact, timeAgo } from "./format";

describe("rs", () => {
  it("uses Pakistani digit grouping", () => expect(rs(34820000)).toBe("Rs 3,48,200"));
  it("shows paisa only when there are some", () => expect(rs(12050)).toBe("Rs 120.50"));
  it("shows zero", () => expect(rs(0)).toBe("Rs 0"));
  it("puts the minus before Rs", () => expect(rs(-50000)).toBe("-Rs 500"));
});

describe("rsCompact", () => {
  it("uses lakhs", () => expect(rsCompact(34820000)).toBe("Rs 3.48L"));
  it("uses crores", () => expect(rsCompact(1_200_000_000)).toBe("Rs 1.2Cr"));
  it("shows whole rupees below a lakh", () => expect(rsCompact(1845050)).toBe("Rs 18,451"));
});

describe("timeAgo", () => {
  const now = new Date("2026-11-28T12:00:00Z");
  it("never", () => expect(timeAgo(null, now)).toBe("Never"));
  it("just now", () => expect(timeAgo("2026-11-28T11:59:40Z", now)).toBe("just now"));
  it("minutes", () => expect(timeAgo("2026-11-28T11:55:00Z", now)).toBe("5m ago"));
  it("hours", () => expect(timeAgo("2026-11-28T10:00:00Z", now)).toBe("2h ago"));
  it("yesterday", () => expect(timeAgo("2026-11-27T08:00:00Z", now)).toBe("Yesterday"));
  it("days", () => expect(timeAgo("2026-11-25T12:00:00Z", now)).toBe("3 days ago"));
  it("date this year", () => expect(timeAgo("2026-10-12T12:00:00Z", now)).toBe("12 Oct"));
  it("date last year", () => expect(timeAgo("2025-10-12T12:00:00Z", now)).toBe("12 Oct 2025"));
});

describe("pctChange", () => {
  it("is null when there is nothing to compare with", () => expect(pctChange(5, 0)).toBeNull());
  it("rounds to a whole percent", () => expect(pctChange(118, 100)).toBe(18));
  it("can go down", () => expect(pctChange(50, 100)).toBe(-50));
});

describe("initials", () => {
  it("first and last", () => expect(initials("Usman Ali Khan")).toBe("UK"));
  it("single name", () => expect(initials("ali")).toBe("AL"));
  it("empty", () => expect(initials("")).toBe("?"));
});
