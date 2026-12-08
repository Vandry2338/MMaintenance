import { describe, expect, it } from "vitest";
import { offerByHandle, offers, takesBookingFee } from "./catalogue";

describe("the booking fee", () => {
  const fee = (h: string) => takesBookingFee(offerByHandle(h)!);
  it("is added to one-off jobs a resident books", () => {
    expect(fee("geyser-valve-replacement")).toBe(true);
    expect(fee("child-safe-home-check")).toBe(true);
  });
  it("is never added to memberships, yearly plans, seats or quotes", () => {
    expect(fee("home-care-membership")).toBe(false);
    expect(fee("geyser-plan")).toBe(false);
    expect(fee("homeowner-workshop")).toBe(false);
    expect(fee("painting-quote")).toBe(false);
  });
  it("is not added to an assessment visit, which is credited to the job", () => {
    expect(fee("assessment-visit")).toBe(false);
  });
});

describe("the catalogue", () => {
  it("has unique handles", () => {
    const handles = offers.map((o) => o.handle);
    expect(new Set(handles).size).toBe(handles.length);
  });
});
