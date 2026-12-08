"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth/require-role";
import { addJobPhotos, transitionJob } from "@/lib/jobs/service";
import { createAdminClient } from "@/lib/supabase/admin";

const back = (id: string, kind: "done" | "error", msg: string): never =>
  redirect(`/contractor/jobs/${id}?${kind}=${encodeURIComponent(msg)}`);

/** The job must belong to the signed-in contractor's company; checked before every write. */
async function ownJob(form: FormData) {
  const viewer = await requireRole("contractor", "/contractor");
  const id = z.string().uuid().safeParse(form.get("jobId"));
  if (!id.success || !viewer.contractorId) redirect("/contractor");
  const db = createAdminClient();
  const { data: job } = await db
    .from("jobs")
    .select("id, status, contractor_id")
    .eq("id", id.data)
    .maybeSingle();
  if (!job || job.contractor_id !== viewer.contractorId) redirect("/contractor");
  return { viewer, db, job: job as { id: string; status: string; contractor_id: string } };
}

const MOVES = {
  accept: {
    to: "accepted",
    from: ["offered"],
    done: "Accepted. The customer has been told you're coming.",
  },
  decline: { to: "new", from: ["offered"], done: "Declined. Thanks for letting us know." },
  checkin: { to: "in_progress", from: ["accepted"], done: "Checked in. Take your before photos." },
  complete: {
    to: "completed",
    from: ["in_progress"],
    done: "Completed. The customer will be asked to sign off.",
  },
} as const;

/** The contractor business accepts the contractor agreement once, before its first job. */
export async function acceptAgreement() {
  const viewer = await requireRole("contractor", "/contractor");
  if (!viewer.contractorId) redirect("/contractor");
  const db = createAdminClient();
  await db
    .from("contractors")
    .update({ agreement_accepted_at: new Date().toISOString() })
    .eq("id", viewer.contractorId)
    .is("agreement_accepted_at", null);
  revalidatePath("/contractor");
  redirect(`/contractor?done=${encodeURIComponent("Thank you. The agreement is accepted.")}`);
}

export async function contractorMove(form: FormData) {
  const { viewer, db, job } = await ownJob(form);
  const move = z.enum(["accept", "decline", "checkin", "complete"]).safeParse(form.get("move"));
  if (!move.success) back(job.id, "error", "Unknown action");
  if (move.data === "accept") {
    const { data: firm } = await db
      .from("contractors")
      .select("agreement_accepted_at")
      .eq("id", job.contractor_id)
      .maybeSingle();
    if (!firm?.agreement_accepted_at)
      back(job.id, "error", "Accept the contractor agreement on your jobs page first");
  }
  const m = MOVES[move.data!];
  const r = await transitionJob(
    db,
    job.id,
    m.to,
    { type: "contractor", id: viewer.userId },
    { expectFrom: [...m.from] },
  );
  revalidatePath("/contractor");
  if (!r.ok) back(job.id, "error", r.reason);
  if (move.data === "decline") redirect(`/contractor?done=${encodeURIComponent(m.done)}`);
  back(job.id, "done", m.done);
}

export async function contractorPhotos(form: FormData) {
  const { db, job } = await ownJob(form);
  const kind = z.enum(["before", "after"]).safeParse(form.get("kind"));
  if (!kind.success) back(job.id, "error", "Choose before or after");
  if (!["in_progress", "accepted"].includes(job.status))
    back(job.id, "error", "Photos can be added once you have checked in");
  const files = form
    .getAll("photos")
    .filter((f): f is File => f instanceof File && f.size > 0)
    .slice(0, 10);
  if (!files.length) back(job.id, "error", "Choose at least one photo");
  const r = await addJobPhotos(db, job.id, kind.data!, files);
  if (!r.ok) back(job.id, "error", r.reason);
  back(job.id, "done", `${r.ok ? r.added : 0} ${kind.data} photo(s) added.`);
}
