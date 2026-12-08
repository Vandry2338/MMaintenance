import { notFound } from "next/navigation";
import { SubmitButton } from "@/components/app/submit-button";
import { BackLink, Dl, JobPill, Notice, Panel, btn } from "@/components/app/ui";
import { formatSast, type JobStatus } from "@/lib/jobs/rules";
import { photoLinks } from "@/lib/jobs/service";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { contractorMove, contractorPhotos } from "../../actions";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function Move({
  id,
  move,
  label,
  className,
}: {
  id: string;
  move: string;
  label: string;
  className: string;
}) {
  return (
    <form action={contractorMove}>
      <input type="hidden" name="jobId" value={id} />
      <input type="hidden" name="move" value={move} />
      <SubmitButton className={className}>{label}</SubmitButton>
    </form>
  );
}

function PhotoForm({ id, kind, label }: { id: string; kind: "before" | "after"; label: string }) {
  return (
    <form action={contractorPhotos} className="flex flex-col gap-2">
      <input type="hidden" name="jobId" value={id} />
      <input type="hidden" name="kind" value={kind} />
      <label className="flex flex-col gap-1.5 font-medium">
        {label}
        <input
          type="file"
          name="photos"
          accept="image/*"
          capture="environment"
          multiple
          required
          className="text-[15px] file:mr-3 file:h-11 file:rounded-sm file:border-0 file:bg-surface-warm file:px-4 file:font-medium"
        />
      </label>
      <SubmitButton className={btn.secondary} pendingLabel="Uploading…">
        Upload {kind} photos
      </SubmitButton>
    </form>
  );
}

export default async function ContractorJobPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const supabase = await createClient();
  if (!supabase) notFound();
  // Row Level Security: another company's job is simply not found.
  const { data: job } = await supabase
    .from("jobs")
    .select(
      "id, ref, title, trade, scope, status, slot_start, slot_end, customer_notes, preferred_time, price_cents, homes(address, stand_number, access_notes, customer_name), estates(name), technicians(full_name)",
    )
    .eq("id", id)
    .maybeSingle();
  if (!job) notFound();
  const status = job.status as JobStatus;
  const home = job.homes as unknown as {
    address: string | null;
    stand_number: string | null;
    access_notes: string | null;
    customer_name: string | null;
  } | null;
  const photos = await photoLinks(createAdminClient(), [id]).catch(() => []);
  const count = (k: string) => photos.filter((p) => p.kind === k).length;
  const showCustomer = status !== "offered";

  return (
    <main className="flex flex-col gap-5">
      <BackLink href="/contractor">My jobs</BackLink>
      <div className="flex items-center justify-between gap-2">
        <span className="t-label text-ink-muted">{job.ref as string}</span>
        <JobPill status={status} />
      </div>
      <h1 className="t-h2 -mt-2">{job.title as string}</h1>
      <Notice done={sp.done} error={sp.error} />

      {status === "offered" ? (
        <div className="grid grid-cols-2 gap-3">
          <Move
            id={id}
            move="decline"
            label="Decline"
            className={`${btn.secondary} h-14 w-full text-lg`}
          />
          <Move id={id} move="accept" label="Accept job" className={btn.big} />
        </div>
      ) : null}
      {status === "accepted" ? (
        <Move id={id} move="checkin" label="I'm on site: check in" className={btn.big} />
      ) : null}

      <Panel title="When and where">
        <Dl
          items={[
            [
              "Time",
              job.slot_start
                ? `${formatSast(job.slot_start as string)} to ${formatSast(job.slot_end as string)
                    .split(" ")
                    .pop()}`
                : "To be agreed",
            ],
            ["Estate", (job.estates as unknown as { name: string } | null)?.name],
            ["Technician", (job.technicians as unknown as { full_name: string } | null)?.full_name],
            ["Address", showCustomer ? home?.address : "Shown once you accept"],
            ["Stand", showCustomer ? home?.stand_number : "—"],
            ["Access", showCustomer ? home?.access_notes : "—"],
            [
              "Customer",
              // First name only: residents are contacted through Estate Home Care, never directly.
              showCustomer
                ? `${(home?.customer_name ?? "").split(" ")[0] || "Resident"} · contact through Estate Home Care`
                : "—",
            ],
          ]}
        />
      </Panel>

      <Panel title="The job">
        <Dl
          items={[
            ["Trade", job.trade as string],
            ["Scope", (job.scope as string) ?? "As booked"],
            ["Customer notes", job.customer_notes as string | null],
            ["Preferred time", job.preferred_time as string | null],
          ]}
        />
      </Panel>

      {status === "in_progress" ? (
        <Panel title="Photos">
          <p className="mb-4 text-[15px] text-ink-muted">
            Before: {count("before")} · After: {count("after")}. At least one after photo is needed
            to complete.
          </p>
          <div className="flex flex-col gap-5">
            <PhotoForm id={id} kind="before" label="Before photos" />
            <PhotoForm id={id} kind="after" label="After photos" />
          </div>
        </Panel>
      ) : null}

      {photos.length ? (
        <ul className="grid grid-cols-3 gap-2">
          {photos.map((p) => (
            <li
              key={p.id}
              className="relative aspect-square overflow-hidden rounded-md bg-surface-warm"
            >
              {p.url ? (
                // eslint-disable-next-line @next/next/no-img-element -- signed private links
                <img src={p.url} alt={`${p.kind} photo`} className="size-full object-cover" />
              ) : null}
              <span className="absolute bottom-1 left-1 rounded-sm bg-night/80 px-1 text-[10px] uppercase text-night-ink">
                {p.kind}
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      {status === "in_progress" ? (
        <Move id={id} move="complete" label="Mark complete" className={btn.big} />
      ) : null}
      {status === "completed" ? (
        <p className="rounded-md bg-good/10 p-4 text-good">
          Waiting for the customer to sign off. You&apos;re paid once they do, or automatically
          after 48 hours without a problem reported.
        </p>
      ) : null}
    </main>
  );
}
