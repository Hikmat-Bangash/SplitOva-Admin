import { describe, expect, it } from "vitest";
import { userStatus } from "./status";

const now = new Date("2026-11-28T12:00:00Z");
const base = { blocked_at: null, blocked_until: null, deleted_at: null, groups: 2 };

describe("userStatus", () => {
  it("active", () => expect(userStatus(base, now)).toBe("active"));
  it("no group", () => expect(userStatus({ ...base, groups: 0 }, now)).toBe("no_group"));
  it("blocked beats no group", () =>
    expect(userStatus({ ...base, groups: 0, blocked_at: "2026-11-27T00:00:00Z" }, now)).toBe("blocked"));
  it("an ended block counts as active", () =>
    expect(userStatus({ ...base, blocked_at: "2026-11-20T00:00:00Z", blocked_until: "2026-11-27T00:00:00Z" }, now)).toBe("active"));
  it("deleted beats everything", () =>
    expect(userStatus({ ...base, deleted_at: "2026-11-27T00:00:00Z", blocked_at: "2026-11-27T00:00:00Z" }, now)).toBe("deleted"));
});
