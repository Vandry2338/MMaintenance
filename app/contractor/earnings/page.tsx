import { Empty } from "@/components/app/ui";
import { formatRandCents, formatSast } from "@/lib/jobs/rules";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Earnings" };

export default async function EarningsPage() {
  const supabase = await createClient();
  // Row Level Security: only this contractor's payouts.
  const { data } = supabase
    ? await supabase
        .from("payouts")
        .select(
          "id, amount_cents, commission_cents, job_price_cents, status, paid_at, batch_ref, created_at, jobs(ref, title)",
        )
        .order("created_at", { ascending: false })
        .limit(300)
    : { data: [] };
  const rows = data ?? [];
  const due = rows.filter((r) => r.status === "due");
  const paid = rows.filter((r) => r.status === "paid");
  const sum = (l: typeof rows) => l.reduce((s, r) => s + (r.amount_cents as number), 0);
  return (
    <main className="flex flex-col gap-6">
      <h1 className="t-h2">Earnings</h1>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-line bg-surface p-4">
          <p className="text-sm text-ink-muted">Owed to you</p>
          <p className="t-num text-2xl">{formatRandCents(sum(due))}</p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-4">
          <p className="text-sm text-ink-muted">Paid so far</p>
          <p className="t-num text-2xl">{formatRandCents(sum(paid))}</p>
        </div>
      </div>
      {[
        { title: "Owed", list: due },
        { title: "Paid", list: paid },
      ].map((g) => (
        <section key={g.title} className="flex flex-col gap-2">
          <h2 className="font-semibold">{g.title}</h2>
          {g.list.length === 0 ? <Empty>Nothing {g.title.toLowerCase()} yet.</Empty> : null}
          {g.list.map((r) => {
            const j = r.jobs as unknown as { ref: string; title: string } | null;
            return (
              <div
                key={r.id}
                className="flex items-center justify-between gap-3 rounded-md border border-line bg-surface p-3"
              >
                <div>
                  <p className="font-medium">{j?.title}</p>
                  <p className="text-sm text-ink-muted">
                    {j?.ref} · {formatRandCents(r.job_price_cents as number)} less{" "}
                    {formatRandCents(r.commission_cents as number)} commission
                    {r.status === "paid" ? ` · paid ${formatSast(r.paid_at as string, false)}` : ""}
                  </p>
                </div>
                <p className="t-num text-lg font-semibold">
                  {formatRandCents(r.amount_cents as number)}
                </p>
              </div>
            );
          })}
        </section>
      ))}
    </main>
  );
}
