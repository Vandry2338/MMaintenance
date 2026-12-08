import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { readConfig } from "@/lib/config";
import {
  canTransition,
  computePayout,
  guaranteeDays,
  guaranteeUntil,
  isEligible,
  todaySast,
  validateSlot,
  type Actor,
  type Credential,
  type JobStatus,
} from "./rules";

/**
 * Server-side job operations. Every status change goes through transitionJob (AGENTS.md).
 * Called only from server actions and route handlers that have already checked who is asking;
 * `db` is the service-role client, so the checks here are the security boundary for writes.
 */

type Db = SupabaseClient;
export type Result<T = object> = ({ ok: true } & T) | { ok: false; reason: string };

export async function transitionJob(
  db: Db,
  jobId: string,
  to: JobStatus,
  actor: { type: Actor; id: string | null },
  opts: { note?: string; patch?: Record<string, unknown>; expectFrom?: JobStatus[] } = {},
): Promise<Result> {
  const { data: job, error } = await db
    .from("jobs")
    .select("id, ref, status, price_cents, contractor_id, homes(member_until)")
    .eq("id", jobId)
    .maybeSingle();
  if (error || !job) return { ok: false, reason: "Job not found" };
  const from = job.status as JobStatus;
  if (opts.expectFrom && !opts.expectFrom.includes(from)) {
    return { ok: false, reason: `The job is ${from.replace("_", " ")} now` };
  }
  if (!canTransition(from, to, actor.type)) {
    return { ok: false, reason: `A ${actor.type} cannot move a job from ${from} to ${to}` };
  }

  const now = new Date();
  const patch: Record<string, unknown> = { ...(opts.patch ?? {}), status: to };

  if (to === "completed" && from === "in_progress") {
    const { count } = await db
      .from("job_photos")
      .select("id", { count: "exact", head: true })
      .eq("job_id", jobId)
      .eq("kind", "after");
    if (!count) return { ok: false, reason: "Add at least one after photo before completing" };
    patch.completed_at = now.toISOString();
  }
  if (to === "completed" && from === "disputed") patch.completed_at = now.toISOString();
  if (to === "accepted") patch.accepted_at = now.toISOString();
  if (to === "in_progress" && from === "accepted") patch.checked_in_at = now.toISOString();
  if (to === "new" && from === "offered") {
    Object.assign(patch, {
      contractor_id: null,
      technician_id: null,
      slot_start: null,
      slot_end: null,
      accepted_at: null,
    });
  }
  if (to === "signed_off") {
    patch.signed_off_at = now.toISOString();
    const cfg = readConfig();
    const home = (Array.isArray(job.homes) ? job.homes[0] : job.homes) as
      | { member_until: string | null }
      | null
      | undefined;
    const days = guaranteeDays(home?.member_until ?? null, todaySast(now), {
      base: cfg.GUARANTEE_DAYS,
      member: cfg.MEMBER_GUARANTEE_DAYS,
    });
    patch.guarantee_until = guaranteeUntil(now, days);
  }

  // Only moves the job if nobody else moved it first.
  const { data: moved, error: upErr } = await db
    .from("jobs")
    .update(patch)
    .eq("id", jobId)
    .eq("status", from)
    .select("id");
  if (upErr) return { ok: false, reason: upErr.message };
  if (!moved?.length)
    return {
      ok: false,
      reason: "The job changed while you were looking at it. Refresh and try again.",
    };

  await db.from("job_events").insert({
    job_id: jobId,
    from_status: from,
    to_status: to,
    actor_type: actor.type,
    actor_id: actor.id,
    note: opts.note ?? null,
  });

  if (to === "signed_off" && job.contractor_id) {
    const p = computePayout(job.price_cents as number, readConfig().COMMISSION_RATE);
    if (p) {
      await db.from("payouts").upsert(
        {
          job_id: jobId,
          contractor_id: job.contractor_id,
          job_price_cents: p.jobPriceCents,
          commission_cents: p.commissionCents,
          amount_cents: p.amountCents,
          status: "due",
        },
        { onConflict: "job_id", ignoreDuplicates: true },
      );
    }
  }
  return { ok: true };
}

/** Assign a contractor and technician to a new job (T11). Re-checks eligibility on the server. */
export async function assignJob(
  db: Db,
  input: {
    jobId: string;
    contractorId: string;
    technicianId: string;
    date: string;
    start: string;
    end: string;
    staffId: string;
  },
): Promise<Result> {
  const { data: job } = await db
    .from("jobs")
    .select("id, status, trade, estate_id, estates(work_days, work_start, work_end)")
    .eq("id", input.jobId)
    .maybeSingle();
  if (!job) return { ok: false, reason: "Job not found" };
  if (job.status !== "new") return { ok: false, reason: "Only a new job can be assigned" };
  const estate = job.estates as unknown as {
    work_days: number[];
    work_start: string;
    work_end: string;
  } | null;
  if (!job.estate_id || !estate) return { ok: false, reason: "Set the job's estate first" };

  const slot = validateSlot(estate, input.date, input.start, input.end);
  if (!slot.ok) return { ok: false, reason: slot.reason };

  const [{ data: contractor }, { data: technician }, { data: creds }] = await Promise.all([
    db
      .from("contractors")
      .select("id, status, trades, company_name")
      .eq("id", input.contractorId)
      .maybeSingle(),
    db
      .from("technicians")
      .select("id, contractor_id, active, full_name")
      .eq("id", input.technicianId)
      .maybeSingle(),
    db
      .from("credentials")
      .select("type, expires_on, technician_id, estate_id")
      .eq("contractor_id", input.contractorId),
  ]);
  if (!contractor) return { ok: false, reason: "Contractor not found" };
  const check = isEligible({
    contractor: contractor as never,
    technician: (technician as never) ?? null,
    credentials: (creds ?? []) as Credential[],
    job: { trade: job.trade as string, estate_id: job.estate_id as string },
    date: input.date,
  });
  if (!check.eligible) return { ok: false, reason: `Not eligible: ${check.reasons.join("; ")}` };

  return transitionJob(
    db,
    input.jobId,
    "offered",
    { type: "staff", id: input.staffId },
    {
      expectFrom: ["new"],
      note: `Offered to ${contractor.company_name} (${(technician as { full_name: string }).full_name})`,
      patch: {
        contractor_id: input.contractorId,
        technician_id: input.technicianId,
        slot_start: slot.slotStart.toISOString(),
        slot_end: slot.slotEnd.toISOString(),
      },
    },
  );
}

/** Rule 8: a guarantee call-back is a new zero-price job for the same contractor. */
export async function openCallback(
  db: Db,
  jobId: string,
  actor: { type: "staff" | "customer"; id: string | null },
  note: string,
): Promise<Result<{ ref?: string }>> {
  const { data: job } = await db
    .from("jobs")
    .select(
      "id, ref, home_id, estate_id, trade, title, contractor_id, technician_id, guarantee_until, status",
    )
    .eq("id", jobId)
    .maybeSingle();
  if (!job) return { ok: false, reason: "Job not found" };
  if (job.status !== "signed_off" || !job.guarantee_until)
    return { ok: false, reason: "Only a signed-off job has a guarantee" };
  if (todaySast() > (job.guarantee_until as string))
    return { ok: false, reason: `The guarantee ended on ${job.guarantee_until}` };
  const { data: open } = await db
    .from("jobs")
    .select("id")
    .eq("parent_job_id", jobId)
    .not("status", "in", "(signed_off,cancelled)")
    .limit(1);
  if (open?.length) return { ok: false, reason: "A call-back for this job is already open" };

  const { data: child, error } = await db
    .from("jobs")
    .insert({
      home_id: job.home_id,
      estate_id: job.estate_id,
      trade: job.trade,
      title: `Call-back: ${job.title}`,
      scope: note,
      price_cents: 0,
      status: "offered",
      contractor_id: job.contractor_id,
      technician_id: job.technician_id,
      parent_job_id: job.id,
      customer_notes: note,
    })
    .select("id, ref")
    .single();
  if (error || !child)
    return { ok: false, reason: error?.message ?? "Could not open the call-back" };
  await db.from("job_events").insert({
    job_id: child.id,
    from_status: null,
    to_status: "offered",
    actor_type: actor.type,
    actor_id: actor.id,
    note: `Guarantee call-back for ${job.ref}: ${note}`,
  });
  return { ok: true, ref: child.ref as string };
}

/** Rule 9: sign off every job completed longer ago than AUTO_SIGNOFF_HOURS. */
export async function autoSignOff(
  db: Db,
  now: Date = new Date(),
): Promise<{ signedOff: string[] }> {
  const hours = readConfig().AUTO_SIGNOFF_HOURS;
  const cutoff = new Date(now.getTime() - hours * 3_600_000).toISOString();
  const { data } = await db
    .from("jobs")
    .select("id, ref")
    .eq("status", "completed")
    .lt("completed_at", cutoff);
  const signedOff: string[] = [];
  for (const j of data ?? []) {
    const r = await transitionJob(
      db,
      j.id as string,
      "signed_off",
      { type: "system", id: null },
      {
        note: `No objection within ${hours} hours`,
      },
    );
    if (r.ok) signedOff.push(j.ref as string);
  }
  return { signedOff };
}

// ── Photos and documents in private storage ─────────────────────────────────────────────

export const PHOTO_BUCKET = "job-photos";
export const DOC_BUCKET = "credential-documents";
const MAX_BYTES = 12 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);

export function checkImage(file: File): string | null {
  if (!file || file.size === 0) return "Choose a photo";
  if (file.size > MAX_BYTES) return "Each photo must be under 12 MB";
  if (!IMAGE_TYPES.has(file.type)) return "Photos must be JPEG, PNG, WebP or HEIC";
  return null;
}

export async function addJobPhotos(
  db: Db,
  jobId: string,
  kind: "customer" | "before" | "after",
  files: File[],
): Promise<Result<{ added: number }>> {
  let added = 0;
  for (const file of files) {
    const bad = checkImage(file);
    if (bad) return { ok: false, reason: bad };
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `${jobId}/${kind}/${crypto.randomUUID()}.${ext}`;
    const { error } = await db.storage
      .from(PHOTO_BUCKET)
      .upload(path, file, { contentType: file.type, upsert: false });
    if (error) return { ok: false, reason: `Upload failed: ${error.message}` };
    await db.from("job_photos").insert({ job_id: jobId, kind, path });
    added++;
  }
  return { ok: true, added };
}

/** Signed links that expire after an hour, for the photos of one or more jobs. */
export async function photoLinks(db: Db, jobIds: string[]) {
  if (!jobIds.length) return [];
  const { data } = await db
    .from("job_photos")
    .select("id, job_id, kind, path, created_at")
    .in("job_id", jobIds)
    .order("created_at");
  const rows = data ?? [];
  if (!rows.length) return [];
  const { data: signed } = await db.storage.from(PHOTO_BUCKET).createSignedUrls(
    rows.map((r) => r.path as string),
    3600,
  );
  return rows.map((r, i) => ({
    id: r.id as string,
    jobId: r.job_id as string,
    kind: r.kind as "customer" | "before" | "after",
    url: signed?.[i]?.signedUrl ?? null,
  }));
}
