import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { RecordJob } from "@/components/app/home-record";
import type { JobStatus } from "./rules";
import { photoLinks } from "./service";

/** Loads a home and its record. `db` is either the staff user's client or the service role. */
export async function loadHomeRecord(
  db: SupabaseClient,
  admin: SupabaseClient,
  by: { id?: string; token?: string },
  linkJobs = false,
) {
  let q = db
    .from("homes")
    .select(
      "id, address, stand_number, customer_name, customer_phone, customer_email, member_until, home_token, estates(name)",
    );
  q = by.id ? q.eq("id", by.id) : q.eq("home_token", by.token ?? "");
  const { data: home } = await q.maybeSingle();
  if (!home) return null;
  const { data: jobs } = await db
    .from("jobs")
    .select(
      "id, ref, title, trade, status, price_cents, signed_off_at, completed_at, created_at, guarantee_until, customer_token, contractors(company_name)",
    )
    .eq("home_id", home.id)
    .neq("status", "cancelled")
    .order("created_at", { ascending: false });
  const list: RecordJob[] = (jobs ?? []).map((j) => ({
    id: j.id as string,
    ref: j.ref as string,
    title: j.title as string,
    trade: j.trade as string,
    status: j.status as JobStatus,
    price_cents: j.price_cents as number,
    signed_off_at: j.signed_off_at as string | null,
    completed_at: j.completed_at as string | null,
    created_at: j.created_at as string,
    guarantee_until: j.guarantee_until as string | null,
    company: (j.contractors as unknown as { company_name: string } | null)?.company_name ?? null,
    link: linkJobs ? `/job/${j.customer_token}` : `/staff/jobs/${j.id}`,
  }));
  const photos = await photoLinks(
    admin,
    list.filter((j) => j.status === "signed_off" || j.status === "completed").map((j) => j.id),
  ).catch(() => []);
  return {
    home: {
      id: home.id as string,
      address: home.address as string | null,
      stand_number: home.stand_number as string | null,
      customer_name: home.customer_name as string | null,
      customer_phone: home.customer_phone as string | null,
      customer_email: home.customer_email as string | null,
      member_until: home.member_until as string | null,
      home_token: home.home_token as string,
      estate: (home.estates as unknown as { name: string } | null)?.name ?? null,
    },
    jobs: list,
    photos: photos.filter((p) => p.kind !== "customer"),
  };
}
