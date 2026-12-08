"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth/require-role";
import { readConfig } from "@/lib/config";
import { cancellationCharge } from "@/lib/jobs/rules";
import { assignJob, DOC_BUCKET, openCallback, transitionJob } from "@/lib/jobs/service";
import { formatRand } from "@/lib/shopify/map";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Staff actions. Each one checks the role again (a hidden button is not a control),
 * validates its input with zod, then writes with the service role.
 */

const uuid = z.string().uuid();
const back = (path: string, kind: "done" | "error", msg: string): never =>
  redirect(`${path}${path.includes("?") ? "&" : "?"}${kind}=${encodeURIComponent(msg)}`);

async function staff() {
  const viewer = await requireRole("staff", "/staff");
  return { viewer, db: createAdminClient() };
}

export async function assignAction(form: FormData) {
  const { viewer, db } = await staff();
  const p = z
    .object({
      jobId: uuid,
      pick: z.string().regex(/^[0-9a-f-]{36}:[0-9a-f-]{36}$/),
      date: z.string(),
      start: z.string(),
      end: z.string(),
    })
    .safeParse(Object.fromEntries(form));
  if (!p.success)
    back(`/staff/jobs/${form.get("jobId")}`, "error", "Choose a technician, a date and a time");
  const { jobId, pick, date, start, end } = p.data!;
  const [contractorId, technicianId] = pick.split(":") as [string, string];
  const r = await assignJob(db, {
    jobId,
    contractorId,
    technicianId,
    date,
    start,
    end,
    staffId: viewer.userId,
  });
  revalidatePath("/staff");
  if (!r.ok) back(`/staff/jobs/${jobId}`, "error", r.reason);
  back(
    `/staff/jobs/${jobId}`,
    "done",
    "Offered to the contractor. They will see it on their phone.",
  );
}

const JOB_MOVES = {
  unassign: { to: "new", from: ["offered"], done: "Unassigned. The job is back to new." },
  cancel: {
    to: "cancelled",
    from: ["new", "offered", "accepted"],
    done: "Job cancelled. Refund it in Shopify if needed.",
  },
  resolve: {
    to: "completed",
    from: ["disputed"],
    done: "Dispute resolved. The customer can sign off again.",
  },
  resume: {
    to: "in_progress",
    from: ["awaiting_extra_payment"],
    done: "Extra work declined. The job is back in progress.",
  },
} as const;

export async function jobAction(form: FormData) {
  const { viewer, db } = await staff();
  const p = z
    .object({
      jobId: uuid,
      move: z.enum(["unassign", "cancel", "resolve", "resume"]),
      note: z.string().max(500).optional(),
      waive: z.literal("yes").optional(),
    })
    .safeParse(Object.fromEntries(form));
  if (!p.success) back("/staff", "error", "Something was missing from that form");
  const { jobId, move, note, waive } = p.data!;
  const m = JOB_MOVES[move];
  // A cancellation works out the trip fee before the status changes (customer terms).
  let charge: { feeCents: number; refundCents: number } | null = null;
  if (move === "cancel") {
    const { data: j } = await db
      .from("jobs")
      .select("price_cents, slot_start")
      .eq("id", jobId)
      .maybeSingle();
    if (j) {
      const cfg = readConfig();
      charge = cancellationCharge({
        priceCents: j.price_cents ?? 0,
        slotStart: j.slot_start,
        now: new Date(),
        waived: waive === "yes",
        feeCents: cfg.CANCEL_FEE_CENTS,
        freeHours: cfg.CANCEL_FREE_HOURS,
      });
    }
  }
  const r = await transitionJob(
    db,
    jobId,
    m.to,
    { type: "staff", id: viewer.userId },
    {
      expectFrom: [...m.from],
      note: note || undefined,
    },
  );
  revalidatePath("/staff");
  if (!r.ok) back(`/staff/jobs/${jobId}`, "error", r.reason);
  if (charge) {
    await db
      .from("jobs")
      .update({ cancel_fee_cents: charge.feeCents, refund_cents: charge.refundCents })
      .eq("id", jobId);
    back(
      `/staff/jobs/${jobId}`,
      "done",
      `Job cancelled. Refund ${formatRand(charge.refundCents)} in Shopify` +
        (charge.feeCents ? `; ${formatRand(charge.feeCents)} is kept for the trip.` : "."),
    );
  }
  back(`/staff/jobs/${jobId}`, "done", m.done);
}

export async function setJobEstateAction(form: FormData) {
  const { db } = await staff();
  const p = z.object({ jobId: uuid, estateId: uuid }).safeParse(Object.fromEntries(form));
  if (!p.success) back("/staff", "error", "Choose an estate");
  const { jobId, estateId } = p.data!;
  const { data: job } = await db.from("jobs").select("home_id").eq("id", jobId).single();
  await db.from("jobs").update({ estate_id: estateId, attention_reason: null }).eq("id", jobId);
  if (job?.home_id)
    await db
      .from("homes")
      .update({ estate_id: estateId })
      .eq("id", job.home_id)
      .is("estate_id", null);
  revalidatePath("/staff");
  back(`/staff/jobs/${jobId}`, "done", "Estate set.");
}

export async function updateScopeAction(form: FormData) {
  const { db } = await staff();
  const p = z
    .object({ jobId: uuid, scope: z.string().max(4000) })
    .safeParse(Object.fromEntries(form));
  if (!p.success) back("/staff", "error", "Scope is too long");
  await db
    .from("jobs")
    .update({ scope: p.data!.scope || null })
    .eq("id", p.data!.jobId);
  back(`/staff/jobs/${p.data!.jobId}`, "done", "Scope saved.");
}

export async function staffCallbackAction(form: FormData) {
  const { viewer, db } = await staff();
  const p = z
    .object({ jobId: uuid, note: z.string().min(3).max(1000) })
    .safeParse(Object.fromEntries(form));
  if (!p.success) back(`/staff/jobs/${form.get("jobId")}`, "error", "Describe the returning fault");
  const r = await openCallback(
    db,
    p.data!.jobId,
    { type: "staff", id: viewer.userId },
    p.data!.note,
  );
  revalidatePath("/staff");
  if (!r.ok) back(`/staff/jobs/${p.data!.jobId}`, "error", r.reason);
  back(
    `/staff/jobs/${p.data!.jobId}`,
    "done",
    `Call-back ${r.ok ? r.ref : ""} offered to the same contractor at no charge.`,
  );
}

// ── Contractors ─────────────────────────────────────────────────────────────────────────

const ContractorSchema = z.object({
  company_name: z.string().trim().min(2).max(200),
  contact_name: z.string().trim().max(200).optional(),
  trades: z.string().trim().max(500),
  phone: z.string().trim().max(40).optional(),
  email: z.string().trim().email().max(200).optional().or(z.literal("")),
  bank_name: z.string().trim().max(100).optional(),
  bank_account: z.string().trim().max(40).optional(),
  bank_branch: z.string().trim().max(20).optional(),
});

const tradesFrom = (s: string) =>
  s
    .split(/[\n,]/)
    .map((t) => t.trim())
    .filter(Boolean);

export async function saveContractorAction(form: FormData) {
  const { db } = await staff();
  const id = form.get("id");
  const p = ContractorSchema.safeParse(Object.fromEntries(form));
  const here = id ? `/staff/contractors/${id}` : "/staff/contractors";
  if (!p.success) back(here, "error", "Check the company name and email");
  const row = { ...p.data!, email: p.data!.email || null, trades: tradesFrom(p.data!.trades) };
  if (id) {
    if (!uuid.safeParse(id).success) back("/staff/contractors", "error", "Unknown contractor");
    await db
      .from("contractors")
      .update(row)
      .eq("id", id as string);
    revalidatePath("/staff/contractors");
    back(here, "done", "Saved.");
  }
  const { data, error } = await db
    .from("contractors")
    .insert({ ...row, status: "active" })
    .select("id")
    .single();
  if (error || !data) back(here, "error", error?.message ?? "Could not add the contractor");
  revalidatePath("/staff/contractors");
  back(
    `/staff/contractors/${data!.id}`,
    "done",
    "Contractor added. Now add technicians and credentials.",
  );
}

export async function setContractorStatusAction(form: FormData) {
  const { db } = await staff();
  const p = z
    .object({ id: uuid, status: z.enum(["applied", "active", "suspended"]) })
    .safeParse(Object.fromEntries(form));
  if (!p.success) back("/staff/contractors", "error", "Unknown status");
  await db.from("contractors").update({ status: p.data!.status }).eq("id", p.data!.id);
  revalidatePath("/staff/contractors");
  back(`/staff/contractors/${p.data!.id}`, "done", `Status set to ${p.data!.status}.`);
}

export async function addTechnicianAction(form: FormData) {
  const { db } = await staff();
  const p = z
    .object({
      contractor_id: uuid,
      full_name: z.string().trim().min(2).max(200),
      phone: z.string().trim().max(40).optional(),
    })
    .safeParse(Object.fromEntries(form));
  if (!p.success)
    back(`/staff/contractors/${form.get("contractor_id")}`, "error", "Enter the technician's name");
  await db.from("technicians").insert({ ...p.data!, active: true });
  back(`/staff/contractors/${p.data!.contractor_id}`, "done", "Technician added.");
}

export async function toggleTechnicianAction(form: FormData) {
  const { db } = await staff();
  const p = z
    .object({ id: uuid, contractor_id: uuid, active: z.enum(["true", "false"]) })
    .safeParse(Object.fromEntries(form));
  if (!p.success) back("/staff/contractors", "error", "Unknown technician");
  await db
    .from("technicians")
    .update({ active: p.data!.active === "true" })
    .eq("id", p.data!.id)
    .eq("contractor_id", p.data!.contractor_id);
  back(`/staff/contractors/${p.data!.contractor_id}`, "done", "Technician updated.");
}

export async function addCredentialAction(form: FormData) {
  const { viewer, db } = await staff();
  const p = z
    .object({
      contractor_id: uuid,
      type: z.enum(["insurance", "trade_registration", "gate_registration"]),
      reference: z.string().trim().max(200).optional(),
      expires_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      technician_id: uuid.optional().or(z.literal("")),
      estate_id: uuid.optional().or(z.literal("")),
    })
    .safeParse(Object.fromEntries(form));
  const here = `/staff/contractors/${form.get("contractor_id")}`;
  if (!p.success) back(here, "error", "Choose a type and an expiry date");
  const c = p.data!;
  const gate = c.type === "gate_registration";
  if (gate && (!c.technician_id || !c.estate_id))
    back(here, "error", "A gate registration needs a technician and an estate");
  let document_path: string | null = null;
  const file = form.get("document");
  if (file instanceof File && file.size > 0) {
    if (file.size > 15 * 1024 * 1024) back(here, "error", "Documents must be under 15 MB");
    if (!/^(application\/pdf|image\/(jpeg|png|webp))$/.test(file.type))
      back(here, "error", "Documents must be PDF, JPEG, PNG or WebP");
    const ext = file.type === "application/pdf" ? "pdf" : file.type.split("/")[1];
    document_path = `${c.contractor_id}/${crypto.randomUUID()}.${ext}`;
    const { error } = await db.storage
      .from(DOC_BUCKET)
      .upload(document_path, file, { contentType: file.type });
    if (error) back(here, "error", `Upload failed: ${error.message}`);
  }
  const { error } = await db.from("credentials").insert({
    contractor_id: c.contractor_id,
    type: c.type,
    reference: c.reference || null,
    expires_on: c.expires_on,
    technician_id: gate ? c.technician_id : null,
    estate_id: gate ? c.estate_id : null,
    document_path,
    verified_by: viewer.userId,
    verified_at: new Date().toISOString(),
  });
  if (error) back(here, "error", error.message);
  revalidatePath("/staff/contractors");
  back(here, "done", "Credential saved.");
}

export async function removeCredentialAction(form: FormData) {
  const { db } = await staff();
  const p = z.object({ id: uuid, contractor_id: uuid }).safeParse(Object.fromEntries(form));
  if (!p.success) back("/staff/contractors", "error", "Unknown credential");
  await db
    .from("credentials")
    .delete()
    .eq("id", p.data!.id)
    .eq("contractor_id", p.data!.contractor_id);
  revalidatePath("/staff/contractors");
  back(`/staff/contractors/${p.data!.contractor_id}`, "done", "Credential removed.");
}

// ── Payouts ─────────────────────────────────────────────────────────────────────────────

export async function markPaidAction(form: FormData) {
  const { db } = await staff();
  const ids = form
    .getAll("payout")
    .map(String)
    .filter((x) => uuid.safeParse(x).success);
  const batch = z.string().trim().min(2).max(100).safeParse(form.get("batch_ref"));
  if (!ids.length) back("/staff/payouts", "error", "Select at least one payment");
  if (!batch.success) back("/staff/payouts", "error", "Enter the bank batch reference");
  const { data, error } = await db
    .from("payouts")
    .update({ status: "paid", paid_at: new Date().toISOString(), batch_ref: batch.data })
    .in("id", ids)
    .eq("status", "due")
    .select("id");
  if (error) back("/staff/payouts", "error", error.message);
  revalidatePath("/staff/payouts");
  back(
    "/staff/payouts?tab=paid",
    "done",
    `${data?.length ?? 0} payment(s) marked paid in batch ${batch.data}.`,
  );
}
