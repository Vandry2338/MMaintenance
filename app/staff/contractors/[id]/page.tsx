import { notFound } from "next/navigation";
import { SubmitButton } from "@/components/app/submit-button";
import { BackLink, ColourPill, Field, Notice, Panel, btn, inputClass } from "@/components/app/ui";
import { StatusPill } from "@/components/ui/status-pill";
import { credentialStatus, formatRandCents, todaySast } from "@/lib/jobs/rules";
import { createClient } from "@/lib/supabase/server";
import {
  addCredentialAction,
  addTechnicianAction,
  removeCredentialAction,
  saveContractorAction,
  setContractorStatusAction,
  toggleTechnicianAction,
} from "../../actions";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const TYPE_LABEL = {
  insurance: "Insurance",
  trade_registration: "Trade registration",
  gate_registration: "Gate registration",
} as const;

export default async function ContractorPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const supabase = await createClient();
  if (!supabase) notFound();
  const { data: c } = await supabase.from("contractors").select("*").eq("id", id).maybeSingle();
  if (!c) notFound();
  const [{ data: techs }, { data: creds }, { data: estates }, { data: owed }] = await Promise.all([
    supabase.from("technicians").select("*").eq("contractor_id", id).order("full_name"),
    supabase.from("credentials").select("*").eq("contractor_id", id).order("expires_on"),
    supabase.from("estates").select("id, name").order("name"),
    supabase.from("payouts").select("amount_cents, status").eq("contractor_id", id),
  ]);
  const today = todaySast();
  const due = (owed ?? [])
    .filter((p) => p.status === "due")
    .reduce((s, p) => s + (p.amount_cents as number), 0);
  const techName = (tid: string | null) => (techs ?? []).find((t) => t.id === tid)?.full_name ?? "";
  const estateName = (eid: string | null) => (estates ?? []).find((e) => e.id === eid)?.name ?? "";

  return (
    <main className="flex flex-col gap-6">
      <BackLink href="/staff/contractors">All contractors</BackLink>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="t-h2">{c.company_name as string}</h1>
          <p className="text-ink-muted">
            {(c.trades as string[]).join(", ")} · Owed now: {formatRandCents(due)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill
            tone={c.status === "active" ? "good" : c.status === "applied" ? "warn" : "bad"}
          >
            {String(c.status)}
          </StatusPill>
          {(["active", "suspended"] as const)
            .filter((s) => s !== c.status)
            .map((s) => (
              <form key={s} action={setContractorStatusAction}>
                <input type="hidden" name="id" value={id} />
                <input type="hidden" name="status" value={s} />
                <SubmitButton className={s === "active" ? btn.primary : btn.danger}>
                  {s === "active" ? (c.status === "applied" ? "Approve" : "Reactivate") : "Suspend"}
                </SubmitButton>
              </form>
            ))}
        </div>
      </div>
      <Notice done={sp.done} error={sp.error} />
      {c.applied_note ? (
        <Panel title="From their application">
          <p className="whitespace-pre-line">{c.applied_note as string}</p>
        </Panel>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Credentials">
          <ul className="flex flex-col divide-y divide-line">
            {(creds ?? []).map((cr) => (
              <li
                key={cr.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-[15px]"
              >
                <span className="flex flex-col">
                  <span className="font-medium">
                    {TYPE_LABEL[cr.type as keyof typeof TYPE_LABEL]}
                    {cr.technician_id
                      ? ` · ${techName(cr.technician_id as string)} at ${estateName(cr.estate_id as string)}`
                      : ""}
                  </span>
                  <span className="text-ink-muted">
                    {(cr.reference as string) || "No reference"} · expires {cr.expires_on as string}
                    {cr.document_path ? " · document on file" : ""}
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  <ColourPill colour={credentialStatus(cr.expires_on as string, today)} />
                  <form action={removeCredentialAction}>
                    <input type="hidden" name="id" value={cr.id as string} />
                    <input type="hidden" name="contractor_id" value={id} />
                    <SubmitButton className="text-sm text-bad underline underline-offset-4">
                      Remove
                    </SubmitButton>
                  </form>
                </span>
              </li>
            ))}
            {(creds ?? []).length === 0 ? (
              <li className="py-3 text-ink-muted">
                No credentials yet: this contractor cannot be assigned.
              </li>
            ) : null}
          </ul>
          <form
            action={addCredentialAction}
            className="mt-5 grid gap-3 border-t border-line pt-5 sm:grid-cols-2"
          >
            <input type="hidden" name="contractor_id" value={id} />
            <Field label="Type">
              <select name="type" className={inputClass}>
                <option value="insurance">Insurance</option>
                <option value="trade_registration">Trade registration</option>
                <option value="gate_registration">Gate registration</option>
              </select>
            </Field>
            <Field label="Expires on">
              <input type="date" name="expires_on" required className={inputClass} />
            </Field>
            <Field label="Reference">
              <input name="reference" className={inputClass} />
            </Field>
            <Field label="Document" hint="PDF or photo, kept private">
              <input
                type="file"
                name="document"
                accept="application/pdf,image/*"
                className="text-[15px]"
              />
            </Field>
            <Field label="Technician (gate only)">
              <select name="technician_id" className={inputClass}>
                <option value="">—</option>
                {(techs ?? []).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.full_name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Estate (gate only)">
              <select name="estate_id" className={inputClass}>
                <option value="">—</option>
                {(estates ?? []).map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
            </Field>
            <div className="sm:col-span-2">
              <SubmitButton className={btn.primary}>Add credential</SubmitButton>
            </div>
          </form>
        </Panel>

        <div className="flex flex-col gap-6">
          <Panel title="Technicians">
            <ul className="flex flex-col divide-y divide-line">
              {(techs ?? []).map((t) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between gap-2 py-2.5 text-[15px]"
                >
                  <span>
                    {t.full_name as string}{" "}
                    <span className="text-ink-muted">{t.phone as string}</span>
                  </span>
                  <form action={toggleTechnicianAction} className="flex items-center gap-2">
                    <StatusPill tone={t.active ? "good" : "neutral"}>
                      {t.active ? "Active" : "Inactive"}
                    </StatusPill>
                    <input type="hidden" name="id" value={t.id as string} />
                    <input type="hidden" name="contractor_id" value={id} />
                    <input type="hidden" name="active" value={t.active ? "false" : "true"} />
                    <SubmitButton className="text-sm underline underline-offset-4">
                      {t.active ? "Deactivate" : "Activate"}
                    </SubmitButton>
                  </form>
                </li>
              ))}
            </ul>
            <form action={addTechnicianAction} className="mt-4 flex flex-wrap items-end gap-2">
              <input type="hidden" name="contractor_id" value={id} />
              <Field label="Name">
                <input name="full_name" required className={inputClass} />
              </Field>
              <Field label="Phone">
                <input name="phone" className={inputClass} />
              </Field>
              <SubmitButton className={btn.secondary}>Add technician</SubmitButton>
            </form>
          </Panel>

          <Panel title="Details">
            <form action={saveContractorAction} className="grid gap-3 sm:grid-cols-2">
              <input type="hidden" name="id" value={id} />
              <Field label="Company name">
                <input
                  name="company_name"
                  defaultValue={c.company_name as string}
                  required
                  className={inputClass}
                />
              </Field>
              <Field label="Contact person">
                <input
                  name="contact_name"
                  defaultValue={(c.contact_name as string) ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label="Trades">
                <input
                  name="trades"
                  defaultValue={(c.trades as string[]).join(", ")}
                  required
                  className={inputClass}
                />
              </Field>
              <Field label="Phone">
                <input
                  name="phone"
                  defaultValue={(c.phone as string) ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label="Email">
                <input
                  name="email"
                  type="email"
                  defaultValue={(c.email as string) ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label="Bank">
                <input
                  name="bank_name"
                  defaultValue={(c.bank_name as string) ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label="Account number">
                <input
                  name="bank_account"
                  defaultValue={(c.bank_account as string) ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label="Branch code">
                <input
                  name="bank_branch"
                  defaultValue={(c.bank_branch as string) ?? ""}
                  className={inputClass}
                />
              </Field>
              <div className="sm:col-span-2">
                <SubmitButton className={btn.secondary}>Save details</SubmitButton>
              </div>
            </form>
          </Panel>
        </div>
      </div>
    </main>
  );
}
