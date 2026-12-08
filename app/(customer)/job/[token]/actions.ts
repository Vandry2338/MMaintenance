"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { addJobPhotos, openCallback, transitionJob } from "@/lib/jobs/service";
import { createAdminClient } from "@/lib/supabase/admin";

/** Customer actions. The secret token in the link is the only key, so every action looks it up again. */
const Token = z.string().regex(/^[A-Za-z0-9_-]{32,128}$/);
const back = (token: string, kind: "done" | "error", msg: string): never =>
  redirect(`/job/${token}?${kind}=${encodeURIComponent(msg)}`);

async function byToken(form: FormData) {
  const t = Token.safeParse(form.get("token"));
  if (!t.success) redirect("/");
  const db = createAdminClient();
  const { data: job } = await db
    .from("jobs")
    .select("id, status, home_id, contractor_id, rating")
    .eq("customer_token", t.data)
    .maybeSingle();
  if (!job) redirect("/");
  return {
    db,
    token: t.data,
    job: job as {
      id: string;
      status: string;
      home_id: string;
      contractor_id: string | null;
      rating: number | null;
    },
  };
}

export async function submitDetails(form: FormData) {
  const { db, token, job } = await byToken(form);
  if (job.status !== "new")
    back(
      token,
      "error",
      "Details can be changed only before a contractor is assigned. WhatsApp us instead.",
    );
  const p = z
    .object({
      preferred_time: z.string().trim().max(300).optional(),
      customer_notes: z.string().trim().max(3000).optional(),
      access_notes: z.string().trim().max(1000).optional(),
    })
    .safeParse({
      preferred_time: form.get("preferred_time") ?? undefined,
      customer_notes: form.get("customer_notes") ?? undefined,
      access_notes: form.get("access_notes") ?? undefined,
    });
  if (!p.success) back(token, "error", "Some of that was too long");
  const files = form
    .getAll("photos")
    .filter((f): f is File => f instanceof File && f.size > 0)
    .slice(0, 8);
  if (files.length) {
    const r = await addJobPhotos(db, job.id, "customer", files);
    if (!r.ok) back(token, "error", r.reason);
  }
  await db
    .from("jobs")
    .update({
      preferred_time: p.data!.preferred_time || null,
      customer_notes: p.data!.customer_notes || null,
    })
    .eq("id", job.id)
    .eq("status", "new");
  if (p.data!.access_notes)
    await db.from("homes").update({ access_notes: p.data!.access_notes }).eq("id", job.home_id);
  back(token, "done", "Thank you. We have your details and will confirm who is coming and when.");
}

export async function signOff(form: FormData) {
  const { db, token, job } = await byToken(form);
  const r = await transitionJob(
    db,
    job.id,
    "signed_off",
    { type: "customer", id: null },
    { expectFrom: ["completed"], note: "Signed off by the customer" },
  );
  if (!r.ok) back(token, "error", r.reason);
  back(token, "done", "Signed off. Thank you. It's saved to your home record with its guarantee.");
}

export async function reportProblem(form: FormData) {
  const { db, token, job } = await byToken(form);
  const note = z.string().trim().min(3).max(2000).safeParse(form.get("note"));
  if (!note.success) back(token, "error", "Tell us what is wrong");
  const r = await transitionJob(
    db,
    job.id,
    "disputed",
    { type: "customer", id: null },
    {
      expectFrom: ["completed"],
      note: note.data,
      patch: { dispute_note: note.data },
    },
  );
  if (!r.ok) back(token, "error", r.reason);
  back(token, "done", "Thank you. We've paused payment to the contractor and will call you.");
}

export async function rateJob(form: FormData) {
  const { db, token, job } = await byToken(form);
  if (job.status !== "signed_off")
    back(token, "error", "You can rate the job once it is signed off");
  if (job.rating) back(token, "error", "You have already rated this job");
  const p = z
    .object({
      rating: z.coerce.number().int().min(1).max(5),
      comment: z.string().trim().max(1000).optional(),
    })
    .safeParse({
      rating: form.get("rating"),
      comment: form.get("comment") ?? undefined,
    });
  if (!p.success) back(token, "error", "Choose 1 to 5 stars");
  await db
    .from("jobs")
    .update({ rating: p.data!.rating, rating_comment: p.data!.comment || null })
    .eq("id", job.id)
    .is("rating", null);
  if (job.contractor_id) {
    const { data } = await db
      .from("jobs")
      .select("rating")
      .eq("contractor_id", job.contractor_id)
      .not("rating", "is", null);
    const list = (data ?? []).map((r) => r.rating as number);
    if (list.length)
      await db
        .from("contractors")
        .update({ rating: Math.round((list.reduce((a, b) => a + b, 0) / list.length) * 10) / 10 })
        .eq("id", job.contractor_id);
  }
  back(token, "done", "Thank you for rating the job.");
}

export async function customerCallback(form: FormData) {
  const { db, token, job } = await byToken(form);
  const note = z.string().trim().min(3).max(1000).safeParse(form.get("note"));
  if (!note.success) back(token, "error", "Describe the returning fault");
  const r = await openCallback(db, job.id, { type: "customer", id: null }, note.data!);
  if (!r.ok) back(token, "error", r.reason);
  back(
    token,
    "done",
    "We've asked the same contractor to come back, at no charge. We'll confirm a time.",
  );
}
