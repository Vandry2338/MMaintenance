import { notFound } from "next/navigation";
import { SubmitButton } from "@/components/app/submit-button";
import {
  BackLink,
  Dl,
  Field,
  JobPill,
  Notice,
  Panel,
  btn,
  inputClass,
  textareaClass,
} from "@/components/app/ui";
import {
  STATUS_LABEL,
  formatRandCents,
  formatSast,
  isEligible,
  todaySast,
  type Credential,
  type JobStatus,
} from "@/lib/jobs/rules";
import { photoLinks } from "@/lib/jobs/service";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  assignAction,
  jobAction,
  setJobEstateAction,
  staffCallbackAction,
  updateScopeAction,
} from "../../actions";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function addDays(date: string, n: number) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export default async function StaffJobPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const supabase = await createClient();
  if (!supabase) notFound();
  const { data: job } = await supabase
    .from("jobs")
    .select(
      "*, estates(id, name, work_days, work_start, work_end), homes(*), contractors(company_name, phone), technicians(full_name, phone)",
    )
    .eq("id", id)
    .maybeSingle();
  if (!job) notFound();
  const status = job.status as JobStatus;
  const home = job.homes as Record<string, string | null>;
  const estate = job.estates as {
    id: string;
    name: string;
    work_start: string;
    work_end: string;
  } | null;
  const contractor = job.contractors as { company_name: string; phone: string | null } | null;
  const tech = job.technicians as { full_name: string; phone: string | null } | null;

  const [{ data: events }, { data: estates }, { data: payout }, { data: children }] =
    await Promise.all([
      supabase.from("job_events").select("*").eq("job_id", id).order("created_at"),
      supabase.from("estates").select("id, name").order("name"),
      supabase.from("payouts").select("*").eq("job_id", id).maybeSingle(),
      supabase.from("jobs").select("id, ref, status").eq("parent_job_id", id),
    ]);
  const photos = await photoLinks(createAdminClient(), [id]).catch(() => []);

  const checkDate =
    typeof sp.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.date)
      ? sp.date
      : addDays(todaySast(), 1);
  type Option = {
    key: string;
    label: string;
    contractor: string;
    eligible: boolean;
    reasons: string[];
  };
  let options: Option[] = [];
  let others: Option[] = [];
  if (status === "new") {
    const [{ data: cs }, { data: ts }, { data: creds }] = await Promise.all([
      supabase.from("contractors").select("id, company_name, status, trades").order("company_name"),
      supabase.from("technicians").select("id, contractor_id, full_name, active"),
      supabase
        .from("credentials")
        .select("contractor_id, type, expires_on, technician_id, estate_id"),
    ]);
    for (const c of cs ?? []) {
      const techs = (ts ?? []).filter((t) => t.contractor_id === c.id);
      const cCreds = (creds ?? []).filter((x) => x.contractor_id === c.id) as Credential[];
      const list = techs.length ? techs : [null];
      for (const t of list) {
        const r = isEligible({
          contractor: c as never,
          technician: (t as never) ?? null,
          credentials: cCreds,
          job: { trade: job.trade as string, estate_id: job.estate_id as string | null },
          date: checkDate,
        });
        options.push({
          key: t ? `${c.id}:${t.id}` : `${c.id}:none`,
          label: t ? t.full_name : "No technicians yet",
          contractor: c.company_name as string,
          eligible: r.eligible && Boolean(t),
          reasons: r.reasons,
        });
      }
    }
    const doesTrade = (o: (typeof options)[number]) =>
      !o.reasons.some((x) => x.startsWith("Does not do"));
    others = options.filter((o) => !doesTrade(o));
    options = options.filter(doesTrade).sort((a, b) => Number(b.eligible) - Number(a.eligible));
  }

  const customerLink = `/job/${job.customer_token}`;
  const homeLink = home?.home_token ? `/home/${home.home_token}` : null;
  const inGuarantee =
    status === "signed_off" &&
    job.guarantee_until &&
    todaySast() <= (job.guarantee_until as string);

  return (
    <main className="flex flex-col gap-6">
      <BackLink href="/staff">All jobs</BackLink>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="t-label text-ink-muted">
            {job.ref as string} · {job.trade as string}
          </p>
          <h1 className="t-h2 mt-1">{job.title as string}</h1>
        </div>
        <div className="flex items-center gap-3">
          <JobPill status={status} />
          <span className="t-num text-2xl">{formatRandCents(job.price_cents as number)}</span>
        </div>
      </div>
      <Notice done={sp.done} error={sp.error} />
      {job.status === "cancelled" && typeof job.refund_cents === "number" ? (
        <p className="rounded-lg border border-line bg-surface px-4 py-3 text-sm">
          Cancelled: refund <strong>{formatRandCents(job.refund_cents as number)}</strong> in
          Shopify
          {(job.cancel_fee_cents as number) > 0
            ? `, keeping ${formatRandCents(job.cancel_fee_cents as number)} for the trip`
            : ""}
          .
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="flex flex-col gap-6">
          <Panel title="Order and customer">
            <Dl
              items={[
                ["Shopify order", (job.shopify_order_name as string) ?? "Not from Shopify"],
                ["Customer", home?.customer_name],
                ["Phone", home?.customer_phone],
                ["Email", home?.customer_email],
                ["Address", home?.address],
                ["Stand", home?.stand_number],
                ["Estate", estate?.name ?? <span className="text-warn">Not set</span>],
                ["Access notes", home?.access_notes],
                ["Preferred time", job.preferred_time as string | null],
                ["Customer notes", job.customer_notes as string | null],
                [
                  "Membership",
                  home?.member_until ? `Member until ${home.member_until}` : "Not a member",
                ],
              ]}
            />
            <div className="mt-4 flex flex-wrap gap-3 text-[15px]">
              <a
                href={customerLink}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4"
              >
                Customer job page
              </a>
              {homeLink ? (
                <a
                  href={homeLink}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-4"
                >
                  Home record
                </a>
              ) : null}
            </div>
          </Panel>

          <Panel title="Scope">
            <form action={updateScopeAction} className="flex flex-col gap-3">
              <input type="hidden" name="jobId" value={id} />
              <textarea
                name="scope"
                defaultValue={(job.scope as string) ?? ""}
                className={textareaClass}
                placeholder="What the contractor should do"
              />
              <SubmitButton className={`${btn.secondary} self-start`}>Save scope</SubmitButton>
            </form>
          </Panel>

          <Panel title={`Photos (${photos.length})`}>
            {photos.length ? (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {photos.map((p) => (
                  <li
                    key={p.id}
                    className="relative aspect-square overflow-hidden rounded-md bg-surface-warm"
                  >
                    {p.url ? (
                      // eslint-disable-next-line @next/next/no-img-element -- signed private links, not optimisable
                      <img src={p.url} alt={`${p.kind} photo`} className="size-full object-cover" />
                    ) : null}
                    <span className="t-label absolute bottom-1.5 left-1.5 rounded-sm bg-night/80 px-1.5 py-0.5 text-[11px] text-night-ink">
                      {p.kind}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-ink-muted">No photos yet.</p>
            )}
          </Panel>

          <Panel title="Timeline">
            <ol className="flex flex-col gap-3 border-l border-line pl-4">
              <li className="text-[15px]">
                <span className="text-ink-muted">{formatSast(job.created_at as string)}</span> · Job
                created
              </li>
              {(events ?? []).map((e) => (
                <li key={e.id} className="text-[15px]">
                  <span className="text-ink-muted">{formatSast(e.created_at as string)}</span> ·{" "}
                  {e.from_status ? `${STATUS_LABEL[e.from_status as JobStatus]} → ` : ""}
                  <strong>{STATUS_LABEL[e.to_status as JobStatus]}</strong> by{" "}
                  {e.actor_type as string}
                  {e.note ? <span className="block text-ink-muted">{e.note as string}</span> : null}
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        <div className="flex flex-col gap-6">
          {!job.estate_id ? (
            <Panel title="Set the estate" className="border-warn/50">
              <p className="mb-3 text-[15px] text-ink-muted">
                {(job.attention_reason as string) ?? "This order did not say which estate."}
              </p>
              <form action={setJobEstateAction} className="flex gap-2">
                <input type="hidden" name="jobId" value={id} />
                <select name="estateId" required className={`${inputClass} flex-1`}>
                  {(estates ?? []).map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                </select>
                <SubmitButton className={btn.primary}>Set</SubmitButton>
              </form>
            </Panel>
          ) : null}

          {status === "new" && job.estate_id ? (
            <Panel title="Assign a contractor">
              <form className="mb-4 flex items-end gap-2 text-[15px]">
                <Field label="Check eligibility for">
                  <input type="date" name="date" defaultValue={checkDate} className={inputClass} />
                </Field>
                <button className={btn.secondary}>Check</button>
              </form>
              <form action={assignAction} className="flex flex-col gap-4">
                <input type="hidden" name="jobId" value={id} />
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-2 font-medium">
                    Contractors who do {job.trade as string}
                  </legend>
                  {options.length === 0 ? (
                    <p className="text-ink-muted">No contractor does this trade yet.</p>
                  ) : null}
                  {options.map((o) => (
                    <label
                      key={o.key}
                      className={`flex gap-3 rounded-md border p-3 ${o.eligible ? "border-line" : "border-line bg-surface-warm text-ink-muted"}`}
                    >
                      <input
                        type="radio"
                        name="pick"
                        value={o.key}
                        disabled={!o.eligible}
                        required
                        className="mt-1"
                      />
                      <span className="flex flex-col">
                        <span className="font-medium text-ink">
                          {o.contractor} · {o.label}
                        </span>
                        {o.eligible ? (
                          <span className="text-sm text-good">Eligible on {checkDate}</span>
                        ) : (
                          <ul className="text-sm text-bad">
                            {o.reasons.map((r) => (
                              <li key={r}>{r}</li>
                            ))}
                          </ul>
                        )}
                      </span>
                    </label>
                  ))}
                  {others.length ? (
                    <details className="mt-1 text-[15px]">
                      <summary className="cursor-pointer text-ink-muted">
                        Other contractors ({others.length}), not eligible
                      </summary>
                      <ul className="mt-2 flex flex-col gap-2">
                        {others.map((o) => (
                          <li
                            key={o.key}
                            className="rounded-md border border-line bg-surface-warm p-3 text-ink-muted"
                          >
                            <span className="font-medium text-ink">
                              {o.contractor} · {o.label}
                            </span>
                            <ul className="text-sm text-bad">
                              {o.reasons.map((r) => (
                                <li key={r}>{r}</li>
                              ))}
                            </ul>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : null}
                </fieldset>
                <div className="grid grid-cols-3 gap-2">
                  <Field label="Date">
                    <input
                      type="date"
                      name="date"
                      defaultValue={checkDate}
                      required
                      className={inputClass}
                    />
                  </Field>
                  <Field label="From">
                    <input
                      type="time"
                      name="start"
                      defaultValue="09:00"
                      required
                      className={inputClass}
                    />
                  </Field>
                  <Field label="To">
                    <input
                      type="time"
                      name="end"
                      defaultValue="11:00"
                      required
                      className={inputClass}
                    />
                  </Field>
                </div>
                {estate ? (
                  <p className="text-sm text-ink-muted">
                    Contractor hours at {estate.name}: {estate.work_start.slice(0, 5)} to{" "}
                    {estate.work_end.slice(0, 5)}.
                  </p>
                ) : null}
                <SubmitButton className={btn.primary}>Offer the job</SubmitButton>
              </form>
            </Panel>
          ) : null}

          {contractor ? (
            <Panel title="Contractor">
              <Dl
                items={[
                  ["Company", contractor.company_name],
                  ["Technician", tech?.full_name],
                  ["Phone", tech?.phone ?? contractor.phone],
                  [
                    "Time slot",
                    job.slot_start
                      ? `${formatSast(job.slot_start as string)} to ${formatSast(
                          job.slot_end as string,
                        )
                          .split(" ")
                          .pop()}`
                      : "—",
                  ],
                  ["Accepted", formatSast(job.accepted_at as string | null)],
                  ["Checked in", formatSast(job.checked_in_at as string | null)],
                  ["Completed", formatSast(job.completed_at as string | null)],
                ]}
              />
            </Panel>
          ) : null}

          {status === "disputed" ? (
            <Panel title="Customer reported a problem" className="border-bad/40">
              <p className="mb-3">{(job.dispute_note as string) ?? "No details given."}</p>
              <form action={jobAction} className="flex flex-col gap-2">
                <input type="hidden" name="jobId" value={id} />
                <input type="hidden" name="move" value="resolve" />
                <textarea name="note" className={textareaClass} placeholder="How it was resolved" />
                <SubmitButton className={btn.primary}>Mark resolved</SubmitButton>
              </form>
            </Panel>
          ) : null}

          {status === "signed_off" ? (
            <Panel title="Signed off">
              <Dl
                items={[
                  ["Signed off", formatSast(job.signed_off_at as string)],
                  ["Guarantee until", (job.guarantee_until as string) ?? "—"],
                  [
                    "Rating",
                    job.rating
                      ? `${job.rating} / 5${job.rating_comment ? ` · ${job.rating_comment}` : ""}`
                      : "Not rated",
                  ],
                  [
                    "Payment owed",
                    payout
                      ? `${formatRandCents(payout.amount_cents as number)} (${payout.status as string})`
                      : "None (zero-price job)",
                  ],
                ]}
              />
              {inGuarantee ? (
                <form action={staffCallbackAction} className="mt-4 flex flex-col gap-2">
                  <input type="hidden" name="jobId" value={id} />
                  <Field label="Returning fault inside the guarantee">
                    <textarea
                      name="note"
                      required
                      minLength={3}
                      className={textareaClass}
                      placeholder="What has come back"
                    />
                  </Field>
                  <SubmitButton className={btn.secondary}>Open a free call-back</SubmitButton>
                </form>
              ) : null}
              {children?.length ? (
                <p className="mt-3 text-sm text-ink-muted">
                  Call-backs: {children.map((c) => c.ref).join(", ")}
                </p>
              ) : null}
            </Panel>
          ) : null}

          {(["new", "offered", "accepted", "awaiting_extra_payment"] as JobStatus[]).includes(
            status,
          ) ? (
            <Panel title="Other actions">
              <div className="flex flex-wrap gap-2">
                {status === "offered" ? (
                  <form action={jobAction}>
                    <input type="hidden" name="jobId" value={id} />
                    <input type="hidden" name="move" value="unassign" />
                    <SubmitButton className={btn.secondary}>Unassign</SubmitButton>
                  </form>
                ) : null}
                {status === "awaiting_extra_payment" ? (
                  <form action={jobAction}>
                    <input type="hidden" name="jobId" value={id} />
                    <input type="hidden" name="move" value="resume" />
                    <SubmitButton className={btn.secondary}>
                      Decline extra work, resume
                    </SubmitButton>
                  </form>
                ) : null}
                {status !== "awaiting_extra_payment" ? (
                  <form action={jobAction} className="flex flex-col gap-2">
                    <input type="hidden" name="jobId" value={id} />
                    <input type="hidden" name="move" value="cancel" />
                    <p className="text-sm text-ink-muted">
                      Within 24 hours of the slot, the trip fee is kept and the rest refunded.
                    </p>
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" name="waive" value="yes" />
                      Waive the trip fee (a death or hospital stay, or our mistake)
                    </label>
                    <SubmitButton className={btn.danger}>Cancel job</SubmitButton>
                  </form>
                ) : null}
              </div>
            </Panel>
          ) : null}
        </div>
      </div>
    </main>
  );
}
