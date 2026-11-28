import { describe, expect, it } from "vitest";
import { missingServerEnv } from "./setup";

describe("missingServerEnv", () => {
  it("names the service key when it is missing", () => {
    expect(missingServerEnv({ SUPER_ADMIN_EMAILS: "a@x.com" })).toEqual(["SUPABASE_SERVICE_ROLE_KEY"]);
  });
  it("names the owner list when it is empty", () => {
    expect(missingServerEnv({ SUPABASE_SERVICE_ROLE_KEY: "k", SUPER_ADMIN_EMAILS: " , " })).toEqual(["SUPER_ADMIN_EMAILS"]);
  });
  it("is empty when everything is set", () => {
    expect(missingServerEnv({ SUPABASE_SERVICE_ROLE_KEY: "k", SUPER_ADMIN_EMAILS: "a@x.com" })).toEqual([]);
  });
});
