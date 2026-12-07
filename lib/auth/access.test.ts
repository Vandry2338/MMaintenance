import { describe, expect, it } from "vitest";
import { decideAccess, requiredRole, safeNextPath } from "./access";

describe("requiredRole", () => {
  it("protects the staff and contractor areas only", () => {
    expect(requiredRole("/staff")).toBe("staff");
    expect(requiredRole("/staff/jobs/1")).toBe("staff");
    expect(requiredRole("/contractor/earnings")).toBe("contractor");
    expect(requiredRole("/")).toBeNull();
    expect(requiredRole("/staffroom")).toBeNull();
    expect(requiredRole("/job/abc")).toBeNull();
  });
});

describe("decideAccess", () => {
  it("sends signed-out visitors to sign in", () => {
    expect(decideAccess("/staff", null, false)).toEqual({ kind: "sign-in", next: "/staff" });
    expect(decideAccess("/contractor", null, false)).toEqual({
      kind: "sign-in",
      next: "/contractor",
    });
  });
  it("refuses a contractor in the staff area and staff in the contractor area", () => {
    expect(decideAccess("/staff", "contractor", true)).toEqual({ kind: "forbidden" });
    expect(decideAccess("/contractor", "staff", true)).toEqual({ kind: "forbidden" });
  });
  it("refuses a signed-in user with no profile", () => {
    expect(decideAccess("/staff", null, true)).toEqual({ kind: "forbidden" });
  });
  it("allows the right role and every public page", () => {
    expect(decideAccess("/staff/payouts", "staff", true)).toEqual({ kind: "allow" });
    expect(decideAccess("/contractor", "contractor", true)).toEqual({ kind: "allow" });
    expect(decideAccess("/", null, false)).toEqual({ kind: "allow" });
  });
});

describe("safeNextPath", () => {
  it("keeps a same-site path the role may open", () => {
    expect(safeNextPath("/staff/jobs/1", "staff")).toBe("/staff/jobs/1");
  });
  it("refuses other sites and odd paths", () => {
    for (const bad of [
      "https://evil.example",
      "//evil.example",
      "/\\evil.example",
      "staff",
      "/x\n",
    ]) {
      expect(safeNextPath(bad, "staff")).toBe("/staff");
    }
  });
  it("sends each role home when the path is for the other role or missing", () => {
    expect(safeNextPath("/staff", "contractor")).toBe("/contractor");
    expect(safeNextPath(null, "staff")).toBe("/staff");
    expect(safeNextPath(undefined, null)).toBe("/");
  });
});
