import Link from "next/link";
import { SubmitButton } from "@/components/app/submit-button";
import { ColourPill, Empty, Field, Notice, Panel, btn, inputClass } from "@/components/app/ui";
import { StatusPill } from "@/components/ui/status-pill";
import { credentialStatus, todaySast, worstColour, type Colour } from "@/lib/jobs/rules";
import { createClient } from "@/lib/supabase/server";
import { saveContractorAction } from "../actions";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const metadata = { title: "Contractors · Staff" };

export default async function ContractorsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const supabase = await createClient();
  if (!supabase) return null;
  const [{ data: cs }, { data: creds }, { data: techs }] = await Promise.all([
    supabase.from("contractors").select("*").order("status").order("company_name"),
    supabase.from("credentials").select("contractor_id, type, expires_on, technician_id"),
    supabase.from("technicians").select("id, contractor_id, active"),
  ]);
  const today = todaySast();
  const colourOf = (id: string): Colour => {
    const mine = (creds ?? []).filter((c) => c.contractor_id === id);
    const has = (t: string) => mine.filter((c) => c.type === t && !c.technician_id);
    const colours: Colour[] = ["insurance", "trade_registration"].map((t) => {
      const latest = has(t).sort((a, b) =>
        (b.expires_on as string).localeCompare(a.expires_on as string),
      )[0];
      return credentialStatus(latest?.expires_on as string | undefined, today);
    });
    for (const t of (techs ?? []).filter((x) => x.contractor_id === id && x.active)) {
      const gates = mine.filter((c) => c.type === "gate_registration" && c.technician_id === t.id);
      const best = gates.sort((a, b) =>
        (b.expires_on as string).localeCompare(a.expires_on as string),
      )[0];
      colours.push(credentialStatus(best?.expires_on as string | undefined, today));
    }
    return worstColour(colours);
  };
  const applied = (cs ?? []).filter((c) => c.status === "applied");
  const others = (cs ?? []).filter((c) => c.status !== "applied");

  return (
    <main className="flex flex-col gap-6">
      <div>
        <h1 className="t-h2">Contractors</h1>
        <p className="text-ink-muted">
          Red means a credential has expired or is missing: that contractor cannot be assigned.
        </p>
      </div>
      <Notice done={sp.done} error={sp.error} />
      {applied.length ? (
        <Panel title={`New applications (${applied.length})`} className="border-warn/40">
          <ul className="flex flex-col divide-y divide-line">
            {applied.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <span>
                  <Link
                    href={`/staff/contractors/${c.id}`}
                    className="font-medium underline underline-offset-4"
                  >
                    {c.company_name}
                  </Link>
                  <span className="text-ink-muted">
                    {" "}
                    · {(c.trades as string[]).join(", ")} · {c.phone}
                  </span>
                </span>
                <StatusPill tone="warn">Applied</StatusPill>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
      <div className="overflow-x-auto rounded-lg border border-line bg-surface">
        <table className="w-full min-w-[720px] text-left text-[15px]">
          <thead className="border-b border-line text-ink-muted">
            <tr>
              <th className="p-3 font-medium">Company</th>
              <th className="p-3 font-medium">Trades</th>
              <th className="p-3 font-medium">Status</th>
              <th className="p-3 font-medium">Credentials</th>
              <th className="p-3 font-medium">Rating</th>
            </tr>
          </thead>
          <tbody>
            {others.map((c) => (
              <tr key={c.id} className="border-b border-line last:border-0">
                <td className="p-3">
                  <Link
                    href={`/staff/contractors/${c.id}`}
                    className="font-medium underline underline-offset-4"
                  >
                    {c.company_name}
                  </Link>
                </td>
                <td className="p-3">{(c.trades as string[]).join(", ")}</td>
                <td className="p-3">
                  <StatusPill tone={c.status === "active" ? "good" : "bad"}>
                    {c.status === "active" ? "Active" : "Suspended"}
                  </StatusPill>
                </td>
                <td className="p-3">
                  <ColourPill colour={colourOf(c.id)} />
                </td>
                <td className="p-3 t-num">{c.rating ? Number(c.rating).toFixed(1) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {others.length === 0 ? (
          <div className="p-4">
            <Empty>No contractors yet.</Empty>
          </div>
        ) : null}
      </div>
      <Panel title="Add a contractor">
        <form action={saveContractorAction} className="grid gap-4 md:grid-cols-2">
          <Field label="Company name">
            <input name="company_name" required className={inputClass} />
          </Field>
          <Field label="Contact person">
            <input name="contact_name" className={inputClass} />
          </Field>
          <Field label="Trades" hint="Comma separated, as on the job (e.g. Plumbing and geysers)">
            <input name="trades" required className={inputClass} />
          </Field>
          <Field label="Phone">
            <input name="phone" className={inputClass} />
          </Field>
          <Field label="Email">
            <input name="email" type="email" className={inputClass} />
          </Field>
          <Field label="Bank">
            <input name="bank_name" className={inputClass} />
          </Field>
          <Field label="Account number">
            <input name="bank_account" className={inputClass} />
          </Field>
          <Field label="Branch code">
            <input name="bank_branch" className={inputClass} />
          </Field>
          <div className="md:col-span-2">
            <SubmitButton className={btn.primary}>Add contractor</SubmitButton>
          </div>
        </form>
      </Panel>
    </main>
  );
}
