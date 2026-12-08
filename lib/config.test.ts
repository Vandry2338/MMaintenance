import { describe, expect, it } from "vitest";
import { readConfig } from "./config";

describe("readConfig", () => {
  it("uses the placeholder defaults when nothing is set", () => {
    expect(readConfig({})).toEqual({
      COMMISSION_RATE: 0.14,
      GUARANTEE_DAYS: 90,
      MEMBER_GUARANTEE_DAYS: 180,
      CANCEL_FEE_CENTS: 35000,
      CANCEL_FREE_HOURS: 24,
      AUTO_SIGNOFF_HOURS: 48,
    });
  });

  it("reads values from the environment", () => {
    expect(
      readConfig({ COMMISSION_RATE: "0.12", GUARANTEE_DAYS: "180", AUTO_SIGNOFF_HOURS: "24" }),
    ).toEqual({
      COMMISSION_RATE: 0.12,
      GUARANTEE_DAYS: 180,
      MEMBER_GUARANTEE_DAYS: 180,
      CANCEL_FEE_CENTS: 35000,
      CANCEL_FREE_HOURS: 24,
      AUTO_SIGNOFF_HOURS: 24,
    });
  });

  it("refuses a commission rate above 1", () => {
    expect(() => readConfig({ COMMISSION_RATE: "14" })).toThrow();
  });
});
