import { notFound } from "next/navigation";
import { SubmitButton } from "@/components/app/submit-button";
import {
  Dl,
  Field,
  JobPill,
  Notice,
  Panel,
  btn,
  inputClass,
  textareaClass,
} from "@/components/app/ui";
import { formatRandCents, formatSast, todaySast, type JobStatus } from "@/lib/jobs/rules";
import { photoLinks } from "@/lib/jobs/service";
import { createAdminClient } from "@/lib/supabase/admin";
import { customerCallback, rateJob, reportProblem, signOff, submitDetails } from "./actions";

type Props = {
  params: Promise<{ token: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export const metadata = { title: "Your job" };

const STEPS: { key: JobStatus[]; label: string }[] = [
  { key: ["new"], label: "Booked" },
  { key: ["offered", "accepted"], label: "Contractor confirmed" },
  { key: ["in_progress", "awaiting_extra_payment"], label: "Work under way" },
  { key: ["completed", "disputed"], label: "Ready to sign off" },
  { key: ["signed_off"], label: "Signed off" },
];

export default async function CustomerJobPage({ params, searchParams }: Props) {
  const { token } = await params;
  const sp = await searchParams;
  if (!/^[A-Za-z0-9_-]{32,128}$/.test(token)) notFound();
  const db = createAdminClient();
  const { data: job } = await db
    .from("jobs")
    .select(
      "id, ref, title, trade, status, price_cents, slot_start, slot_end, preferred_time, customer_notes, rating, rating_comment, guarantee_until, signed_off_at, dispute_note, homes(address, access_notes, home_token), contractors(company_name), technicians(full_name)",
    )
    .eq("customer_token", token)
    .maybeSingle();
  if (!job) notFound();
  const status = job.status as JobStatus;
  const home = job.homes as unknown as {
    address: string | null;
    access_notes: string | null;
    home_token: string;
  } | null;
  const contractor = job.contractors as unknown as { company_name: string } | null;
  const tech = job.technicians as unknown as { full_name: string } | null;
  const confirmed = [
    "accepted",
    "in_progress",
    "awaiting_extra_payment",
    "completed",
    "disputed",
    "signed_off",
  ].includes(status);
  const photos = ["completed", "disputed", "signed_off"].includes(status)
    ? await photoLinks(db, [job.id as string]).catch(() => [])
    : [];
  const stepIndex = STEPS.findIndex((s) => s.key.includes(status));
  const inGuarantee =
    status === "signed_off" &&
    job.guarantee_until &&
    todaySast() <= (job.guarantee_until as string);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="t-label text-ink-muted">
          {job.ref as string} · {job.trade as string}
        </p>
        <h1 className="t-h2 mt-1">{job.title as string}</h1>
        <div className="mt-3 flex items-center gap-3">
          <JobPill status={status} />
          <span className="t-num text-lg">{formatRandCents(job.price_cents as number)} paid</span>
        </div>
      </div>
      <Notice done={sp.done} error={sp.error} />

      {status !== "cancelled" ? (
        <ol className="grid grid-cols-5 gap-1" aria-label="Progress">
          {STEPS.map((s, i) => (
            <li key={s.label} className="flex flex-col gap-1.5">
              <span className={`h-1.5 rounded-pill ${i <= stepIndex ? "bg-accent" : "bg-line"}`} />
              <span
                className={`text-[12px] leading-tight ${i === stepIndex ? "font-semibold" : "text-ink-muted"}`}
              >
                {s.label}
              </span>
            </li>
          ))}
        </ol>
      ) : null}

      {confirmed && contractor ? (
        <Panel title="Who is coming">
          <Dl
            items={[
              ["Company", contractor.company_name],
              ["Technician", tech?.full_name],
              [
                "When",
                job.slot_start
                  ? `${formatSast(job.slot_start as string)} to ${formatSast(job.slot_end as string)
                      .split(" ")
                      .pop()}`
                  : "We'll confirm the time",
              ],
            ]}
          />
          <p className="mt-3 text-sm text-ink-muted">
            Their insurance, trade registration and registration at your estate gate were checked
            before we sent them.
          </p>
        </Panel>
      ) : null}

      {status === "new" ? (
        <Panel title="Tell us about the job">
          <form action={submitDetails} className="flex flex-col gap-4">
            <input type="hidden" name="token" value={token} />
            <Field
              label="Photos of the problem"
              hint="Up to 8 photos. They help us send the right person with the right parts."
            >
              <input
                type="file"
                name="photos"
                accept="image/*"
                multiple
                className="text-[15px] file:mr-3 file:h-11 file:rounded-sm file:border-0 file:bg-surface-warm file:px-4 file:font-medium"
              />
            </Field>
            <Field label="What's wrong?">
              <textarea
                name="customer_notes"
                defaultValue={(job.customer_notes as string) ?? ""}
                className={textareaClass}
                placeholder="e.g. The geyser valve on the roof has been dripping since Sunday."
              />
            </Field>
            <Field label="When suits you?" hint="Contractors work inside the estate's hours.">
              <input
                name="preferred_time"
                defaultValue={(job.preferred_time as string) ?? ""}
                className={inputClass}
                placeholder="e.g. Weekday mornings, or Thursday after 10"
              />
            </Field>
            <Field label="Access notes" hint="Gate code process, dogs, where to park.">
              <textarea
                name="access_notes"
                defaultValue={home?.access_notes ?? ""}
                className={textareaClass}
              />
            </Field>
            <SubmitButton className={btn.primary} pendingLabel="Sending…">
              Send details
            </SubmitButton>
          </form>
        </Panel>
      ) : null}

      {photos.length ? (
        <Panel title="Before and after">
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {photos
              .filter((p) => p.kind !== "customer")
              .map((p) => (
                <li
                  key={p.id}
                  className="relative aspect-square overflow-hidden rounded-md bg-surface-warm"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- signed private links */}
                  {p.url ? (
                    <img src={p.url} alt={`${p.kind} photo`} className="size-full object-cover" />
                  ) : null}
                  <span className="absolute bottom-1 left-1 rounded-sm bg-night/80 px-1.5 text-[11px] uppercase text-night-ink">
                    {p.kind}
                  </span>
                </li>
              ))}
          </ul>
        </Panel>
      ) : null}

      {status === "completed" ? (
        <Panel title="Happy with the work?">
          <p className="mb-4 text-[15px] text-ink-muted">
            The contractor is paid only when you sign off. If you don&apos;t respond within 48
            hours, the job is signed off automatically.
          </p>
          <form action={signOff}>
            <input type="hidden" name="token" value={token} />
            <SubmitButton className={btn.big}>Sign off the work</SubmitButton>
          </form>
          <details className="mt-5">
            <summary className="cursor-pointer font-medium">Report a problem instead</summary>
            <form action={reportProblem} className="mt-3 flex flex-col gap-3">
              <input type="hidden" name="token" value={token} />
              <textarea
                name="note"
                required
                minLength={3}
                className={textareaClass}
                placeholder="What isn't right?"
              />
              <SubmitButton className={btn.danger}>Report the problem</SubmitButton>
            </form>
          </details>
        </Panel>
      ) : null}

      {status === "disputed" ? (
        <Panel title="Problem reported">
          <p>{(job.dispute_note as string) ?? ""}</p>
          <p className="mt-2 text-sm text-ink-muted">
            Payment to the contractor is on hold. We&apos;ll be in touch.
          </p>
        </Panel>
      ) : null}

      {status === "signed_off" ? (
        <Panel title="Signed off">
          <Dl
            items={[
              ["Signed off", formatSast(job.signed_off_at as string)],
              ["Guarantee until", job.guarantee_until as string],
            ]}
          />
          {job.rating ? (
            <p className="mt-4">You rated this job {job.rating as number} out of 5.</p>
          ) : (
            <form action={rateJob} className="mt-5 flex flex-col gap-3">
              <input type="hidden" name="token" value={token} />
              <fieldset>
                <legend className="font-medium">How was it?</legend>
                <div className="mt-2 flex gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <label
                      key={n}
                      className="flex size-12 cursor-pointer items-center justify-center rounded-md border border-line has-[:checked]:border-accent has-[:checked]:bg-accent has-[:checked]:text-accent-ink"
                    >
                      <input type="radio" name="rating" value={n} required className="sr-only" />
                      <span className="t-num text-lg">{n}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <textarea
                name="comment"
                className={textareaClass}
                placeholder="Anything to add? (optional)"
              />
              <SubmitButton className={btn.primary}>Send rating</SubmitButton>
            </form>
          )}
          {inGuarantee ? (
            <details className="mt-5">
              <summary className="cursor-pointer font-medium">
                Has the same fault come back?
              </summary>
              <form action={customerCallback} className="mt-3 flex flex-col gap-3">
                <input type="hidden" name="token" value={token} />
                <textarea
                  name="note"
                  required
                  minLength={3}
                  className={textareaClass}
                  placeholder="What has come back?"
                />
                <SubmitButton className={btn.secondary}>Ask for a free call-back</SubmitButton>
              </form>
            </details>
          ) : null}
        </Panel>
      ) : null}

      {home?.home_token ? (
        <a href={`/home/${home.home_token}`} className="text-[15px] underline underline-offset-4">
          See your home&apos;s record
        </a>
      ) : null}
    </div>
  );
}
