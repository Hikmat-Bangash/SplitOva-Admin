import { describe, expect, it } from "vitest";
import { isAdminEmail, parseAdminEmails } from "./admins";

describe("parseAdminEmails", () => {
  it("trims, lowercases, drops blanks and duplicates", () => {
    expect(parseAdminEmails(" A@x.com, b@y.com ,,a@x.com")).toEqual(["a@x.com", "b@y.com"]);
  });
  it("returns an empty list when the env var is missing", () => {
    expect(parseAdminEmails(undefined)).toEqual([]);
  });
});

describe("isAdminEmail", () => {
  it("matches case-insensitively", () => {
    expect(isAdminEmail("A@X.com", ["a@x.com"])).toBe(true);
  });
  it("is false with no email", () => {
    expect(isAdminEmail(null, ["a@x.com"])).toBe(false);
  });
  it("is false for an email not on the list", () => {
    expect(isAdminEmail("c@z.com", ["a@x.com"])).toBe(false);
  });
});
