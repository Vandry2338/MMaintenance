import { describe, expect, it } from "vitest";
import {
  cancellationCharge,
  projectPayments,
  guaranteeDays,
  JOB_STATUSES,
  TRANSITIONS,
  canTransition,
  computePayout,
  credentialStatus,
  guaranteeUntil,
  isDueForAutoSignoff,
  isEligible,
  payoutsCsv,
  validateSlot,
  worstColour,
  type Actor,
  type Credential,
} from "./rules";

const ACTORS: Actor[] = ["system", "staff", "contractor", "customer"];

describe("job transitions", () => {
  it("allows every transition in the table, for exactly its actors", () => {
    for (const t of TRANSITIONS) {
      for (const a of ACTORS) expect(canTransition(t.from, t.to, a)).toBe(t.by.includes(a));
    }
  });

  it("refuses everything not in the table", () => {
    let refused = 0;
    for (const from of JOB_STATUSES)
      for (const to of JOB_STATUSES)
        for (const a of ACTORS) {
          if (TRANSITIONS.some((t) => t.from === from && t.to === to && t.by.includes(a))) continue;
          expect(canTransition(from, to, a)).toBe(false);
          refused++;
        }
    expect(refused).toBeGreaterThan(300);
    expect(canTransition("new", "completed", "staff")).toBe(false);
    expect(canTransition("signed_off", "completed", "staff")).toBe(false);
    expect(canTransition("in_progress", "cancelled", "staff")).toBe(false);
    expect(canTransition("completed", "signed_off", "contractor")).toBe(false);
  });
});

describe("credentialStatus", () => {
  const today = "2026-12-08";
  it.each([
    ["2026-12-07", "red"], // expired yesterday
    ["2026-12-08", "amber"], // expires today
    ["2027-01-07", "amber"], // in 30 days
    ["2027-01-08", "green"], // in 31 days
    [null, "red"], // missing
  ])("%s → %s", (exp, colour) => {
    expect(credentialStatus(exp, today)).toBe(colour);
  });
  it("takes the worst colour", () => {
    expect(worstColour(["green", "amber"])).toBe("amber");
    expect(worstColour(["green", "red", "amber"])).toBe("red");
    expect(worstColour(["green"])).toBe("green");
  });
});

describe("isEligible", () => {
  const ok = () => ({
    contractor: { id: "c1", status: "active" as const, trades: ["Plumbing and geysers"] },
    technician: { id: "t1", contractor_id: "c1", active: true },
    credentials: [
      { type: "insurance", expires_on: "2027-06-01", technician_id: null, estate_id: null },
      {
        type: "trade_registration",
        expires_on: "2027-06-01",
        technician_id: null,
        estate_id: null,
      },
      { type: "gate_registration", expires_on: "2027-03-01", technician_id: "t1", estate_id: "e1" },
    ] as Credential[],
    job: { trade: "Plumbing and geysers", estate_id: "e1" },
    date: "2026-12-10",
  });

  it("passes when every check holds", () => {
    expect(isEligible(ok())).toEqual({ eligible: true, reasons: [] });
  });

  it("fails when the contractor is not active", () => {
    const i = ok();
    i.contractor.status = "suspended" as never;
    expect(isEligible(i).reasons).toEqual(["Contractor is suspended, not active"]);
  });
  it("fails on the wrong trade", () => {
    const i = ok();
    i.job.trade = "Electrical";
    expect(isEligible(i).reasons).toEqual(["Does not do Electrical"]);
  });
  it("fails on expired insurance, with the date", () => {
    const i = ok();
    i.credentials[0]!.expires_on = "2026-11-30";
    expect(isEligible(i).reasons).toEqual(["Insurance expired on 2026-11-30"]);
  });
  it("fails on missing trade registration", () => {
    const i = ok();
    i.credentials.splice(1, 1);
    expect(isEligible(i).reasons).toEqual(["Trade registration missing"]);
  });
  it("fails when the technician is inactive or another company's", () => {
    const i = ok();
    i.technician = { id: "t1", contractor_id: "c2", active: false };
    expect(isEligible(i).reasons).toEqual([
      "Technician belongs to another contractor",
      "Technician is not active",
    ]);
  });
  it("fails without a gate registration for this estate", () => {
    const i = ok();
    i.credentials[2]!.estate_id = "e2";
    expect(isEligible(i).reasons).toEqual(["Gate registration missing for this estate"]);
  });
  it("counts the job date, not today", () => {
    const i = ok();
    i.date = "2027-03-02";
    expect(isEligible(i).reasons).toEqual(["Gate registration expired on 2027-03-01"]);
  });
  it("returns every reason when several checks fail", () => {
    const i = ok();
    i.contractor.status = "applied" as never;
    i.job.trade = "Solar";
    i.credentials = [];
    const r = isEligible(i);
    expect(r.eligible).toBe(false);
    expect(r.reasons).toEqual([
      "Contractor is applied, not active",
      "Does not do Solar",
      "Insurance missing",
      "Trade registration missing",
      "Gate registration missing for this estate",
    ]);
  });
});

describe("validateSlot", () => {
  const estate = { work_days: [1, 2, 3, 4, 5, 6], work_start: "07:30:00", work_end: "17:00:00" };
  it("accepts a slot inside hours, in Johannesburg time", () => {
    const r = validateSlot(estate, "2026-12-10", "09:00", "11:00"); // Thursday
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.slotStart.toISOString()).toBe("2026-12-10T07:00:00.000Z");
  });
  it("refuses outside hours", () => {
    expect(validateSlot(estate, "2026-12-10", "06:30", "08:00")).toMatchObject({ ok: false });
    expect(validateSlot(estate, "2026-12-10", "16:00", "17:30")).toMatchObject({ ok: false });
  });
  it("refuses the wrong day", () => {
    expect(validateSlot(estate, "2026-12-13", "09:00", "10:00")).toEqual({
      ok: false,
      reason: "The estate does not allow contractors on that day",
    }); // Sunday
  });
  it("refuses an end before the start", () => {
    expect(validateSlot(estate, "2026-12-10", "11:00", "10:00")).toMatchObject({ ok: false });
  });
});

describe("payouts and guarantee", () => {
  it("rounds commission to whole cents and pays the rest", () => {
    expect(computePayout(145000, 0.14)).toEqual({
      jobPriceCents: 145000,
      commissionCents: 20300,
      amountCents: 124700,
    });
    expect(computePayout(99, 0.14)).toEqual({
      jobPriceCents: 99,
      commissionCents: 14,
      amountCents: 85,
    }); // 13.86 → 14
    expect(computePayout(1, 0.5)).toEqual({ jobPriceCents: 1, commissionCents: 1, amountCents: 0 });
  });
  it("creates no payout for a zero-price job", () => {
    expect(computePayout(0, 0.14)).toBeNull();
  });
  it("adds the guarantee days to the sign-off date in Johannesburg", () => {
    expect(guaranteeUntil(new Date("2026-12-10T21:30:00Z"), 90)).toBe("2027-03-10"); // 23:30 SAST on the 10th
    expect(guaranteeUntil(new Date("2026-12-10T22:30:00Z"), 90)).toBe("2027-03-11"); // 00:30 SAST on the 11th
  });
  it("signs off automatically only after the hours have passed", () => {
    const done = new Date("2026-12-10T08:00:00Z");
    expect(isDueForAutoSignoff(done, new Date("2026-12-12T07:00:00Z"), 48)).toBe(false); // 47 hours
    expect(isDueForAutoSignoff(done, new Date("2026-12-12T09:00:00Z"), 48)).toBe(true); // 49 hours
  });
});

describe("payoutsCsv", () => {
  it("writes one row per contractor, escapes commas and quotes, and blocks formulas", () => {
    const csv = payoutsCsv([
      {
        company: 'Smith, "Pipes" & Co',
        bank_name: "FNB",
        bank_account: "123",
        bank_branch: "250655",
        amount_cents: 124700,
        refs: ["HC-1001", "HC-1002"],
      },
      {
        company: "=HYPERLINK(1)",
        bank_name: null,
        bank_account: null,
        bank_branch: null,
        amount_cents: 5,
        refs: [],
      },
    ]);
    const lines = csv.trim().split("\n");
    expect(lines[0]).toBe("Contractor,Bank,Account,Branch,Amount (R),Job references");
    expect(lines[1]).toBe('"Smith, ""Pipes"" & Co",FNB,123,250655,1247.00,HC-1001 HC-1002');
    expect(lines[2]).toBe("'=HYPERLINK(1),,,,0.05,");
  });
});

describe("guaranteeDays", () => {
  const days = { base: 90, member: 180 };
  it("gives the base guarantee to a home with no membership", () => {
    expect(guaranteeDays(null, "2026-12-09", days)).toBe(90);
  });
  it("gives the member guarantee when the membership covers the sign-off date", () => {
    expect(guaranteeDays("2027-03-01", "2026-12-09", days)).toBe(180);
    expect(guaranteeDays("2026-12-09", "2026-12-09", days)).toBe(180);
  });
  it("gives the base guarantee when the membership ran out before sign-off", () => {
    expect(guaranteeDays("2026-12-08", "2026-12-09", days)).toBe(90);
  });
});

describe("cancellationCharge", () => {
  const base = { priceCents: 195000, feeCents: 35000, freeHours: 24, waived: false };
  const now = new Date("2026-12-09T08:00:00Z");
  it("refunds everything with more than 24 hours' notice", () => {
    expect(cancellationCharge({ ...base, now, slotStart: "2026-12-10T08:00:01Z" })).toEqual({
      feeCents: 0,
      refundCents: 195000,
    });
  });
  it("keeps the trip fee inside 24 hours, and after the slot has started", () => {
    expect(cancellationCharge({ ...base, now, slotStart: "2026-12-10T08:00:00Z" })).toEqual({
      feeCents: 35000,
      refundCents: 160000,
    });
    expect(cancellationCharge({ ...base, now, slotStart: "2026-12-09T07:00:00Z" }).feeCents).toBe(
      35000,
    );
  });
  it("charges nothing when no slot was booked yet, or when staff waive it", () => {
    expect(cancellationCharge({ ...base, now, slotStart: null }).feeCents).toBe(0);
    expect(
      cancellationCharge({ ...base, now, slotStart: "2026-12-09T09:00:00Z", waived: true })
        .feeCents,
    ).toBe(0);
  });
  it("never keeps more than the job price", () => {
    expect(
      cancellationCharge({ ...base, priceCents: 15000, now, slotStart: "2026-12-09T09:00:00Z" }),
    ).toEqual({ feeCents: 15000, refundCents: 0 });
  });
});

describe("projectPayments", () => {
  it("splits a quote into a deposit and a balance that add up to it", () => {
    expect(projectPayments(4_850_000)).toEqual({
      depositCents: 2_425_000,
      balanceCents: 2_425_000,
    });
    const odd = projectPayments(1_234_567);
    expect(odd.depositCents % 100).toBe(0);
    expect(odd.depositCents + odd.balanceCents).toBe(1_234_567);
  });
  it("takes another deposit percentage", () => {
    expect(projectPayments(1_000_000, 30)).toEqual({
      depositCents: 300_000,
      balanceCents: 700_000,
    });
  });
  it("refuses an empty quote", () => {
    expect(() => projectPayments(0)).toThrow();
  });
});
