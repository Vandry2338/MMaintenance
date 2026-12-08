"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";

const Application = z.object({
  company_name: z.string().trim().min(2, "Company name").max(200),
  contact_name: z.string().trim().min(2, "Your name").max(200),
  phone: z.string().trim().min(9, "Phone number").max(40),
  email: z.string().trim().email("Email").max(200),
  trades: z.array(z.string().trim().min(1).max(80)).min(1, "At least one trade").max(15),
  estates: z.string().trim().max(500).optional(),
  insurance: z.enum(["yes", "no"]),
  technicians: z.string().trim().max(10).optional(),
  note: z.string().trim().max(2000).optional(),
  agreement: z.literal("yes", { message: "Accept the contractor agreement" }),
});

/** A contractor applies from the website. Saved as status "applied" for staff to check and approve. */
export async function applyAsContractor(form: FormData) {
  // Bots fill every field; people never see this one.
  if (String(form.get("website") ?? "").length) redirect("/contractors?sent=1#apply");
  const p = Application.safeParse({
    company_name: form.get("company_name"),
    contact_name: form.get("contact_name"),
    phone: form.get("phone"),
    email: form.get("email"),
    trades: form.getAll("trades").map(String),
    estates: form.get("estates") ?? undefined,
    insurance: form.get("insurance"),
    technicians: form.get("technicians") ?? undefined,
    note: form.get("note") ?? undefined,
    agreement: form.get("agreement"),
  });
  if (!p.success) {
    const missing = p.error.issues.map((i) => i.message).join(", ");
    redirect(`/contractors?error=${encodeURIComponent(`Please check: ${missing}`)}#apply`);
  }
  const a = p.data;
  const note = [
    `Applied on the website on ${new Date().toISOString().slice(0, 10)}.`,
    `Public liability insurance: ${a.insurance}.`,
    a.technicians ? `Technicians: ${a.technicians}.` : "",
    a.estates ? `Estates worked in: ${a.estates}.` : "",
    a.note ? `Note: ${a.note}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const db = createAdminClient();
  const { error } = await db.from("contractors").insert({
    company_name: a.company_name,
    contact_name: a.contact_name,
    phone: a.phone,
    email: a.email,
    trades: a.trades,
    status: "applied",
    applied_note: note,
    agreement_accepted_at: new Date().toISOString(),
  });
  if (error)
    redirect(
      `/contractors?error=${encodeURIComponent("We couldn't save that just now. Please WhatsApp us.")}#apply`,
    );
  redirect("/contractors?sent=1#apply");
}
