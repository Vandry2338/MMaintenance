/**
 * Business rules as plain functions (SPEC.md sections 5 to 7). No database access here,
 * so every rule has a unit test and the server code stays thin.
 */

export const JOB_STATUSES = [
  "new",
  "offered",
  "accepted",
  "in_progress",
  "awaiting_extra_payment",
  "completed",
  "disputed",
  "signed_off",
  "cancelled",
] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];
export type Actor = "system" | "staff" | "contractor" | "customer";

/** SPEC.md section 5, "Allowed transitions". Anything not listed is refused. */
export const TRANSITIONS: { from: JobStatus; to: JobStatus; by: Actor[] }[] = [
  { from: "new", to: "offered", by: ["staff"] },
  { from: "offered", to: "accepted", by: ["contractor"] },
  { from: "offered", to: "new", by: ["contractor", "staff"] },
  { from: "accepted", to: "in_progress", by: ["contractor"] },
  { from: "in_progress", to: "awaiting_extra_payment", by: ["contractor"] },
  { from: "awaiting_extra_payment", to: "in_progress", by: ["system", "staff"] },
  { from: "in_progress", to: "completed", by: ["contractor"] },
  { from: "completed", to: "signed_off", by: ["customer", "system"] },
  { from: "completed", to: "disputed", by: ["customer"] },
  { from: "disputed", to: "completed", by: ["staff"] },
  { from: "new", to: "cancelled", by: ["staff"] },
  { from: "offered", to: "cancelled", by: ["staff"] },
  { from: "accepted", to: "cancelled", by: ["staff"] },
];

export function canTransition(from: JobStatus, to: JobStatus, actor: Actor): boolean {
  return TRANSITIONS.some((t) => t.from === from && t.to === to && t.by.includes(actor));
}

export const STATUS_LABEL: Record<JobStatus, string> = {
  new: "New",
  offered: "Offered",
  accepted: "Accepted",
  in_progress: "In progress",
  awaiting_extra_payment: "Awaiting extra payment",
  completed: "Completed",
  disputed: "Disputed",
  signed_off: "Signed off",
  cancelled: "Cancelled",
};

// ── Credentials and eligibility (SPEC.md section 7) ─────────────────────────────────────

export type CredentialType = "insurance" | "trade_registration" | "gate_registration";
export type Credential = {
  type: CredentialType;
  expires_on: string; // YYYY-MM-DD
  technician_id: string | null;
  estate_id: string | null;
};
export type EligContractor = {
  id: string;
  status: "applied" | "active" | "suspended";
  trades: string[];
};
export type EligTechnician = { id: string; contractor_id: string; active: boolean };
export type EligJob = { trade: string; estate_id: string | null };

export type Colour = "green" | "amber" | "red";

/** Days from a to b, both YYYY-MM-DD, using UTC so time zones cannot shift the answer. */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

/** red if expired or missing, amber if it expires within 30 days, otherwise green. */
export function credentialStatus(expiresOn: string | null | undefined, today: string): Colour {
  if (!expiresOn) return "red";
  const left = daysBetween(today, expiresOn);
  if (left < 0) return "red";
  if (left <= 30) return "amber";
  return "green";
}

export function worstColour(colours: Colour[]): Colour {
  if (colours.includes("red")) return "red";
  if (colours.includes("amber")) return "amber";
  return "green";
}

const LABEL: Record<CredentialType, string> = {
  insurance: "Insurance",
  trade_registration: "Trade registration",
  gate_registration: "Gate registration",
};

function latest(list: Credential[]): Credential | undefined {
  return [...list].sort((a, b) => b.expires_on.localeCompare(a.expires_on))[0];
}

export function isEligible(input: {
  contractor: EligContractor;
  technician: EligTechnician | null;
  credentials: Credential[];
  job: EligJob;
  date: string; // YYYY-MM-DD, the job date
}): { eligible: boolean; reasons: string[] } {
  const { contractor, technician, credentials, job, date } = input;
  const reasons: string[] = [];

  if (contractor.status !== "active")
    reasons.push(`Contractor is ${contractor.status}, not active`);
  if (!contractor.trades.includes(job.trade)) reasons.push(`Does not do ${job.trade}`);

  for (const type of ["insurance", "trade_registration"] as const) {
    const c = latest(credentials.filter((x) => x.type === type && x.technician_id === null));
    if (!c) reasons.push(`${LABEL[type]} missing`);
    else if (c.expires_on < date) reasons.push(`${LABEL[type]} expired on ${c.expires_on}`);
  }

  if (!technician) reasons.push("No technician chosen");
  else {
    if (technician.contractor_id !== contractor.id)
      reasons.push("Technician belongs to another contractor");
    if (!technician.active) reasons.push("Technician is not active");
    if (!job.estate_id) reasons.push("Job has no estate yet");
    else {
      const gate = latest(
        credentials.filter(
          (x) =>
            x.type === "gate_registration" &&
            x.technician_id === technician.id &&
            x.estate_id === job.estate_id,
        ),
      );
      if (!gate) reasons.push("Gate registration missing for this estate");
      else if (gate.expires_on < date)
        reasons.push(`Gate registration expired on ${gate.expires_on}`);
    }
  }
  return { eligible: reasons.length === 0, reasons };
}

// ── Time slots (SPEC.md rule 3) ─────────────────────────────────────────────────────────

export const TZ = "Africa/Johannesburg";
/** South Africa has no daylight saving: always UTC+2. */
const SAST_OFFSET = "+02:00";

/** "2026-12-10" + "09:00" in Johannesburg → a UTC Date. */
export function sastToUtc(date: string, time: string): Date {
  return new Date(`${date}T${time.length === 5 ? `${time}:00` : time}${SAST_OFFSET}`);
}

/** Weekday 1 = Monday … 7 = Sunday, for a YYYY-MM-DD date. */
export function isoWeekday(date: string): number {
  const d = new Date(`${date}T12:00:00Z`).getUTCDay();
  return d === 0 ? 7 : d;
}

export function validateSlot(
  estate: { work_days: number[]; work_start: string; work_end: string },
  date: string,
  start: string,
  end: string,
): { ok: true; slotStart: Date; slotEnd: Date } | { ok: false; reason: string } {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !/^\d{2}:\d{2}$/.test(start) ||
    !/^\d{2}:\d{2}$/.test(end)
  ) {
    return { ok: false, reason: "Choose a date, a start time and an end time" };
  }
  if (start >= end) return { ok: false, reason: "The end time must be after the start time" };
  if (!estate.work_days.includes(isoWeekday(date)))
    return { ok: false, reason: "The estate does not allow contractors on that day" };
  const ws = estate.work_start.slice(0, 5);
  const we = estate.work_end.slice(0, 5);
  if (start < ws || end > we)
    return { ok: false, reason: `Contractor hours at this estate are ${ws} to ${we}` };
  return { ok: true, slotStart: sastToUtc(date, start), slotEnd: sastToUtc(date, end) };
}

// ── Money (SPEC.md rules 6 and 7) ───────────────────────────────────────────────────────

export function computePayout(priceCents: number, commissionRate: number) {
  if (!Number.isInteger(priceCents) || priceCents < 0) throw new Error("Price must be whole cents");
  if (priceCents === 0) return null;
  const commissionCents = Math.round(priceCents * commissionRate);
  return { jobPriceCents: priceCents, commissionCents, amountCents: priceCents - commissionCents };
}

/** Sign-off date plus the guarantee length, as YYYY-MM-DD in Johannesburg. */
export function guaranteeUntil(signedOffAt: Date, days: number): string {
  const local = new Date(signedOffAt.getTime() + 2 * 3_600_000);
  local.setUTCDate(local.getUTCDate() + days);
  return local.toISOString().slice(0, 10);
}

/**
 * How a quoted project is paid (customer terms, "Paying"): a deposit to book and the balance
 * before the final day on site, never after the work. The deposit is rounded to whole rands and
 * the balance takes the rest, so the two always add up to the quote. Integer cents.
 */
export function projectPayments(
  totalCents: number,
  depositPercent = 50,
): { depositCents: number; balanceCents: number } {
  if (!Number.isInteger(totalCents) || totalCents <= 0)
    throw new Error("A quote must be above zero");
  const pct = Math.min(100, Math.max(0, depositPercent));
  const depositCents = Math.round((totalCents * pct) / 100 / 100) * 100;
  return { depositCents, balanceCents: totalCents - depositCents };
}

/**
 * What a cancellation costs the resident (customer terms, "Cancelling"): nothing with more than
 * `freeHours` notice before the booked slot, or when there is no slot yet; otherwise a fixed fee
 * that covers the contractor's trip, never more than the job price. Staff can waive it, for
 * example after a death or a hospital stay (CPA s17(5)). Integer cents throughout.
 */
export function cancellationCharge(input: {
  priceCents: number;
  slotStart: string | null;
  now: Date;
  waived: boolean;
  feeCents: number;
  freeHours: number;
}): { feeCents: number; refundCents: number } {
  const { priceCents, slotStart, now, waived, feeCents, freeHours } = input;
  const start = slotStart ? Date.parse(slotStart) : NaN;
  const late = Number.isFinite(start) && start - now.getTime() <= freeHours * 3_600_000;
  const fee = waived || !late ? 0 : Math.min(feeCents, priceCents);
  return { feeCents: fee, refundCents: priceCents - fee };
}

/**
 * Workmanship guarantee length. Every job gets the base guarantee (at least the 3 months the
 * Consumer Protection Act s57 requires); a home whose membership covers the sign-off date gets
 * the member guarantee instead (6 months on every plan, owner's decision 9 Dec 2026).
 */
export function guaranteeDays(
  memberUntil: string | null,
  signOffDate: string,
  days: { base: number; member: number },
): number {
  return memberUntil && memberUntil >= signOffDate ? days.member : days.base;
}

/** Today as YYYY-MM-DD in Johannesburg. */
export function todaySast(now: Date = new Date()): string {
  return new Date(now.getTime() + 2 * 3_600_000).toISOString().slice(0, 10);
}

export function isDueForAutoSignoff(completedAt: Date, now: Date, hours: number): boolean {
  return now.getTime() - completedAt.getTime() > hours * 3_600_000;
}

// ── Display helpers ─────────────────────────────────────────────────────────────────────

export function formatRandCents(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const whole = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const c = abs % 100;
  return `${sign}R ${whole}${c ? `.${String(c).padStart(2, "0")}` : ""}`;
}

export function formatSast(iso: string | Date | null | undefined, withTime = true): string {
  if (!iso) return "—";
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat("en-ZA", {
    timeZone: TZ,
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit", hour12: false } : {}),
  }).format(d);
}

// ── CSV for the bank batch (T16) ────────────────────────────────────────────────────────

export function csvCell(v: string | number | null | undefined): string {
  const s = v === null || v === undefined ? "" : String(v);
  // Neutralise spreadsheet formulas, then quote when needed.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function payoutsCsv(
  rows: {
    company: string;
    bank_name: string | null;
    bank_account: string | null;
    bank_branch: string | null;
    amount_cents: number;
    refs: string[];
  }[],
): string {
  const head = ["Contractor", "Bank", "Account", "Branch", "Amount (R)", "Job references"];
  const body = rows.map((r) =>
    [
      r.company,
      r.bank_name,
      r.bank_account,
      r.bank_branch,
      `${Math.floor(r.amount_cents / 100)}.${String(r.amount_cents % 100).padStart(2, "0")}`,
      r.refs.join(" "),
    ]
      .map(csvCell)
      .join(","),
  );
  return [head.join(","), ...body].join("\n") + "\n";
}
