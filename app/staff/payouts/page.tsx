import Link from "next/link";
import { SubmitButton } from "@/components/app/submit-button";
import { Empty, Field, Notice, btn, inputClass } from "@/components/app/ui";
import { formatRandCents, formatSast } from "@/lib/jobs/rules";
import { createClient } from "@/lib/supabase/server";
import { markPaidAction } from "../actions";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
export const metadata = { title: "Payments owed · Staff" };

export default async function PayoutsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const tab = sp.tab === "paid" ? "paid" : "due";
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("payouts")
    .select(
      "id, job_price_cents, commission_cents, amount_cents, status, paid_at, batch_ref, created_at, contractor_id, contractors(company_name, bank_name, bank_account), jobs(ref, title)",
    )
    .eq("status", tab)
    .order("created_at", { ascending: tab === "due" })
    .limit(500);
  const rows = data ?? [];
  const byContractor = new Map<string, { name: string; total: number; count: number }>();
  for (const r of rows) {
    const c = r.contractors as unknown as { company_name: string } | null;
    const e = byContractor.get(r.contractor_id as string) ?? {
      name: c?.company_name ?? "?",
      total: 0,
      count: 0,
    };
    e.total += r.amount_cents as number;
    e.count++;
    byContractor.set(r.contractor_id as string, e);
  }
  const total = rows.reduce((s, r) => s + (r.amount_cents as number), 0);

  return (
    <main className="flex flex-col gap-6">
      <div>
        <h1 className="t-h2">Payments owed</h1>
        <p className="text-ink-muted">
          A payment becomes due when the customer signs off. Pay the batch from the bank, then mark
          it paid here.
        </p>
      </div>
      <nav aria-label="Payment status" className="flex gap-2">
        {(["due", "paid"] as const).map((t) => (
          <Link
            key={t}
            href={`/staff/payouts?tab=${t}`}
            aria-current={tab === t ? "page" : undefined}
            className={`inline-flex h-10 items-center rounded-pill px-4 font-medium ${tab === t ? "bg-night text-night-ink" : "border border-line bg-surface"}`}
          >
            {t === "due" ? "Due" : "Paid"}
          </Link>
        ))}
      </nav>
      <Notice done={sp.done} error={sp.error} />
      {byContractor.size ? (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from(byContractor.entries()).map(([id, c]) => (
            <li key={id} className="rounded-lg border border-line bg-surface p-4">
              <p className="font-medium">{c.name}</p>
              <p className="t-num mt-1 text-2xl">{formatRandCents(c.total)}</p>
              <p className="text-sm text-ink-muted">
                {c.count} job{c.count === 1 ? "" : "s"}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
      {rows.length === 0 ? (
        <Empty>{tab === "due" ? "Nothing owed right now." : "No payments marked paid yet."}</Empty>
      ) : (
        <form action={markPaidAction} className="flex flex-col gap-4">
          <div className="overflow-x-auto rounded-lg border border-line bg-surface">
            <table className="w-full min-w-[760px] text-left text-[15px]">
              <thead className="border-b border-line text-ink-muted">
                <tr>
                  {tab === "due" ? (
                    <th className="w-10 p-3">
                      <span className="sr-only">Select</span>
                    </th>
                  ) : null}
                  <th className="p-3 font-medium">Job</th>
                  <th className="p-3 font-medium">Contractor</th>
                  <th className="p-3 font-medium">Bank</th>
                  <th className="p-3 text-right font-medium">Price</th>
                  <th className="p-3 text-right font-medium">Commission</th>
                  <th className="p-3 text-right font-medium">Owed</th>
                  <th className="p-3 font-medium">{tab === "due" ? "Due since" : "Paid"}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const c = r.contractors as unknown as {
                    company_name: string;
                    bank_name: string | null;
                    bank_account: string | null;
                  } | null;
                  const j = r.jobs as unknown as { ref: string; title: string } | null;
                  return (
                    <tr key={r.id} className="border-b border-line last:border-0">
                      {tab === "due" ? (
                        <td className="p-3">
                          <input
                            type="checkbox"
                            name="payout"
                            value={r.id as string}
                            aria-label={`Select ${j?.ref}`}
                            defaultChecked
                          />
                        </td>
                      ) : null}
                      <td className="p-3">
                        <span className="t-label text-ink-muted">{j?.ref}</span>
                        <br />
                        {j?.title}
                      </td>
                      <td className="p-3">{c?.company_name}</td>
                      <td className="p-3 text-ink-muted">
                        {c?.bank_name ?? "—"} {c?.bank_account ?? ""}
                      </td>
                      <td className="t-num p-3 text-right">
                        {formatRandCents(r.job_price_cents as number)}
                      </td>
                      <td className="t-num p-3 text-right text-ink-muted">
                        {formatRandCents(r.commission_cents as number)}
                      </td>
                      <td className="t-num p-3 text-right font-semibold">
                        {formatRandCents(r.amount_cents as number)}
                      </td>
                      <td className="p-3 text-ink-muted">
                        {tab === "due"
                          ? formatSast(r.created_at as string, false)
                          : `${formatSast(r.paid_at as string, false)} · ${r.batch_ref}`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="border-t border-line">
                <tr>
                  <td colSpan={tab === "due" ? 6 : 5} className="p-3 text-right font-medium">
                    Total
                  </td>
                  <td className="t-num p-3 text-right font-semibold">{formatRandCents(total)}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
          {tab === "due" ? (
            <div className="flex flex-wrap items-end gap-3">
              <Field label="Bank batch reference">
                <input
                  name="batch_ref"
                  required
                  placeholder="e.g. FNB-2026-12-12"
                  className={inputClass}
                />
              </Field>
              <SubmitButton className={btn.primary}>Mark selected paid</SubmitButton>
              <button
                formAction="/staff/payouts/export"
                formMethod="post"
                className={btn.secondary}
              >
                Download CSV of selected
              </button>
            </div>
          ) : null}
        </form>
      )}
    </main>
  );
}
