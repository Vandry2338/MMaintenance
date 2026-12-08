import { JobPill } from "@/components/app/ui";
import { formatRandCents, formatSast, todaySast, type JobStatus } from "@/lib/jobs/rules";

export type RecordJob = {
  id: string;
  ref: string;
  title: string;
  trade: string;
  status: JobStatus;
  price_cents: number;
  signed_off_at: string | null;
  completed_at: string | null;
  created_at: string;
  guarantee_until: string | null;
  company: string | null;
  link?: string | null;
};
export type RecordPhoto = { jobId: string; kind: string; url: string | null; id: string };

/** The home's record (T17): past jobs, who did them, photos and guarantee dates. */
export function HomeRecord({
  home,
  jobs,
  photos,
}: {
  home: {
    address: string | null;
    stand_number: string | null;
    customer_name: string | null;
    member_until: string | null;
    estate: string | null;
  };
  jobs: RecordJob[];
  photos: RecordPhoto[];
}) {
  const today = todaySast();
  const member = home.member_until && home.member_until >= today;
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-line bg-surface p-4">
          <p className="text-sm text-ink-muted">Home</p>
          <p className="font-semibold">{home.address ?? "Address not given"}</p>
          <p className="text-sm text-ink-muted">
            {home.estate ?? ""}
            {home.stand_number ? ` · Stand ${home.stand_number}` : ""}
          </p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-4">
          <p className="text-sm text-ink-muted">Membership</p>
          <p className="font-semibold">
            {member ? `Member until ${home.member_until}` : "Not a member"}
          </p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-4">
          <p className="text-sm text-ink-muted">Jobs on record</p>
          <p className="t-num text-2xl">{jobs.length}</p>
        </div>
      </div>
      <ol className="flex flex-col gap-4">
        {jobs.map((j) => {
          const ps = photos.filter((p) => p.jobId === j.id && p.url);
          const covered = j.guarantee_until && j.guarantee_until >= today;
          return (
            <li key={j.id} className="rounded-lg border border-line bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="t-label text-ink-muted">
                    {j.ref} · {j.trade}
                  </p>
                  <h3 className="t-h3 mt-1">
                    {j.link ? (
                      <a href={j.link} className="underline-offset-4 hover:underline">
                        {j.title}
                      </a>
                    ) : (
                      j.title
                    )}
                  </h3>
                  <p className="text-[15px] text-ink-muted">
                    {j.company ?? "Not assigned yet"} ·{" "}
                    {formatSast(j.signed_off_at ?? j.completed_at ?? j.created_at, false)} ·{" "}
                    {formatRandCents(j.price_cents)}
                  </p>
                </div>
                <JobPill status={j.status} />
              </div>
              {j.guarantee_until ? (
                <p className={`mt-3 text-[15px] ${covered ? "text-good" : "text-ink-muted"}`}>
                  {covered
                    ? `Guaranteed until ${j.guarantee_until}`
                    : `Guarantee ended ${j.guarantee_until}`}
                </p>
              ) : null}
              {ps.length ? (
                <ul className="mt-3 flex gap-2 overflow-x-auto">
                  {ps.map((p) => (
                    <li
                      key={p.id}
                      className="relative size-24 shrink-0 overflow-hidden rounded-md bg-surface-warm"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- signed private links */}
                      <img
                        src={p.url!}
                        alt={`${p.kind} photo`}
                        className="size-full object-cover"
                      />
                      <span className="absolute bottom-1 left-1 rounded-sm bg-night/80 px-1 text-[10px] uppercase text-night-ink">
                        {p.kind}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
        {jobs.length === 0 ? <li className="text-ink-muted">No jobs yet.</li> : null}
      </ol>
    </div>
  );
}
