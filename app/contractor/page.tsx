import Link from "next/link";
import { Empty, JobPill, Notice } from "@/components/app/ui";
import { formatSast, type JobStatus } from "@/lib/jobs/rules";
import { createClient } from "@/lib/supabase/server";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
export const metadata = { title: "My jobs" };

const GROUPS: { title: string; statuses: JobStatus[] }[] = [
  { title: "Offered to you", statuses: ["offered"] },
  { title: "Upcoming", statuses: ["accepted"] },
  { title: "In progress", statuses: ["in_progress", "awaiting_extra_payment"] },
  { title: "Done", statuses: ["completed", "disputed", "signed_off"] },
];

export default async function ContractorHome({ searchParams }: Props) {
  const sp = await searchParams;
  const supabase = await createClient();
  // Row Level Security returns only this contractor's own jobs (SPEC.md rule 10).
  const { data } = supabase
    ? await supabase
        .from("jobs")
        .select("id, ref, title, status, slot_start, homes(address), estates(name)")
        .in(
          "status",
          GROUPS.flatMap((g) => g.statuses),
        )
        .order("slot_start", { ascending: true, nullsFirst: false })
        .limit(200)
    : { data: [] };
  const jobs = data ?? [];
  return (
    <main className="flex flex-col gap-6">
      <h1 className="t-h2">My jobs</h1>
      <Notice done={sp.done} error={sp.error} />
      {jobs.length === 0 ? <Empty>No jobs yet. New offers appear here.</Empty> : null}
      {GROUPS.map((g) => {
        const list = jobs.filter((j) => g.statuses.includes(j.status as JobStatus));
        if (!list.length) return null;
        return (
          <section key={g.title} aria-labelledby={g.title} className="flex flex-col gap-3">
            <h2 id={g.title} className="font-semibold">
              {g.title} <span className="t-num text-ink-muted">{list.length}</span>
            </h2>
            {list.map((j) => (
              <Link
                key={j.id}
                href={`/contractor/jobs/${j.id}`}
                className="flex flex-col gap-1.5 rounded-lg border border-line bg-surface p-4 active:scale-[0.99]"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="t-label text-ink-muted">{j.ref}</span>
                  <JobPill status={j.status as JobStatus} />
                </span>
                <span className="text-lg font-semibold leading-snug">{j.title}</span>
                <span className="text-[15px] text-ink-muted">
                  {(j.homes as unknown as { address: string | null } | null)?.address ??
                    "Address on accept"}{" "}
                  · {(j.estates as unknown as { name: string } | null)?.name ?? ""}
                </span>
                <span className="text-[15px]">
                  {j.slot_start ? formatSast(j.slot_start as string) : "Time to be agreed"}
                </span>
              </Link>
            ))}
          </section>
        );
      })}
    </main>
  );
}
