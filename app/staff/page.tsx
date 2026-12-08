import Link from "next/link";
import { Empty, Notice } from "@/components/app/ui";
import { STATUS_LABEL, formatRandCents, formatSast, type JobStatus } from "@/lib/jobs/rules";
import { createClient } from "@/lib/supabase/server";

const COLUMNS: JobStatus[] = [
  "new",
  "offered",
  "accepted",
  "in_progress",
  "awaiting_extra_payment",
  "completed",
  "disputed",
  "signed_off",
];

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function StaffBoard({ searchParams }: Props) {
  const sp = await searchParams;
  const estate = typeof sp.estate === "string" ? sp.estate : "";
  const trade = typeof sp.trade === "string" ? sp.trade : "";
  const showDone = sp.done_too === "1";
  const supabase = await createClient();
  if (!supabase) return <p>Supabase is not configured.</p>;

  let q = supabase
    .from("jobs")
    .select(
      "id, ref, title, trade, status, price_cents, slot_start, created_at, attention_reason, estate_id, estates(name), homes(address, customer_name), contractors(company_name)",
    )
    .neq("status", "cancelled")
    .order("created_at", { ascending: false })
    .limit(400);
  if (estate) q = q.eq("estate_id", estate);
  if (trade) q = q.eq("trade", trade);
  const [{ data: jobs }, { data: estates }] = await Promise.all([
    q,
    supabase.from("estates").select("id, name").order("name"),
  ]);
  const list = jobs ?? [];
  const trades = Array.from(new Set(list.map((j) => j.trade as string))).sort();
  const attention = list.filter((j) => j.attention_reason || (j.status === "new" && !j.estate_id));
  const cols = showDone ? COLUMNS : COLUMNS.filter((c) => c !== "signed_off");

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="t-h2">Jobs</h1>
          <p className="text-ink-muted">
            Every paid order becomes a job here. Open a new job to assign a contractor.
          </p>
        </div>
        <form className="flex flex-wrap items-end gap-2 text-[15px]">
          <label className="flex flex-col gap-1">
            <span className="text-sm text-ink-muted">Estate</span>
            <select
              name="estate"
              defaultValue={estate}
              className="h-10 rounded-sm border border-line bg-surface px-2"
            >
              <option value="">All estates</option>
              {(estates ?? []).map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm text-ink-muted">Trade</span>
            <select
              name="trade"
              defaultValue={trade}
              className="h-10 rounded-sm border border-line bg-surface px-2"
            >
              <option value="">All trades</option>
              {trades.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label className="flex h-10 items-center gap-2">
            <input type="checkbox" name="done_too" value="1" defaultChecked={showDone} /> Signed off
          </label>
          <button className="h-10 rounded-sm bg-night px-4 font-medium text-night-ink">
            Filter
          </button>
        </form>
      </div>
      <Notice done={sp.done} error={sp.error} />
      {attention.length ? (
        <section
          aria-labelledby="attention"
          className="rounded-lg border border-warn/40 bg-warn/10 p-4"
        >
          <h2 id="attention" className="font-semibold">
            Needs attention ({attention.length})
          </h2>
          <ul className="mt-2 flex flex-col gap-1 text-[15px]">
            {attention.map((j) => (
              <li key={j.id}>
                <Link href={`/staff/jobs/${j.id}`} className="underline underline-offset-4">
                  {j.ref}
                </Link>{" "}
                {j.title}: {(j.attention_reason as string) ?? "No estate set"}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <div className="-mx-4 overflow-x-auto px-4 pb-4 md:-mx-6 md:px-6">
        <div className="grid auto-cols-[17rem] grid-flow-col gap-4">
          {cols.map((status) => {
            const inCol = list.filter((j) => j.status === status);
            return (
              <section
                key={status}
                aria-labelledby={`col-${status}`}
                className="flex flex-col gap-3 rounded-lg bg-surface-warm p-3"
              >
                <h2
                  id={`col-${status}`}
                  className="flex items-center justify-between px-1 font-semibold"
                >
                  {STATUS_LABEL[status]}
                  <span className="t-num text-sm text-ink-muted">{inCol.length}</span>
                </h2>
                {inCol.length === 0 ? (
                  <p className="px-1 text-sm text-ink-muted">Nothing here</p>
                ) : null}
                {inCol.map((j) => {
                  const home = j.homes as unknown as {
                    address: string | null;
                    customer_name: string | null;
                  } | null;
                  const c = j.contractors as unknown as { company_name: string } | null;
                  const e = j.estates as unknown as { name: string } | null;
                  return (
                    <Link
                      key={j.id}
                      href={`/staff/jobs/${j.id}`}
                      className="flex flex-col gap-1.5 rounded-md border border-line bg-surface p-3 text-[15px] shadow-xs hover:border-ink/30"
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="t-label text-ink-muted">{j.ref}</span>
                        <span className="t-num text-sm">
                          {formatRandCents(j.price_cents as number)}
                        </span>
                      </span>
                      <span className="font-semibold leading-snug">{j.title}</span>
                      <span className="text-sm text-ink-muted">
                        {home?.customer_name ?? "Customer"} · {e?.name ?? "No estate"}
                      </span>
                      {c ? <span className="text-sm">{c.company_name}</span> : null}
                      {j.slot_start ? (
                        <span className="text-sm text-ink-muted">
                          {formatSast(j.slot_start as string)}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </section>
            );
          })}
        </div>
      </div>
      {list.length === 0 ? (
        <Empty>No jobs yet. They appear here when an order is paid on Shopify.</Empty>
      ) : null}
    </main>
  );
}

export const metadata = { title: "Jobs · Staff" };
