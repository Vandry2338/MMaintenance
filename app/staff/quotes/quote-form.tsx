"use client";

import { useActionState } from "react";
import { btn, Field, inputClass, Panel } from "@/components/app/ui";
import { formatRand as rand } from "@/lib/shopify/map";
import { createProjectLinks, type QuoteLinks } from "./actions";

export function QuoteForm() {
  const [state, action, pending] = useActionState<QuoteLinks, FormData>(createProjectLinks, null);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Accepted quote">
        <form action={action} className="flex flex-col gap-4">
          <Field label="Project">
            <input
              name="title"
              required
              className={inputClass}
              placeholder="Kitchen alteration, 12 Main Road"
            />
          </Field>
          <Field label="Quote in rand" hint="The full price, including VAT">
            <input
              name="total"
              required
              inputMode="decimal"
              className={inputClass}
              placeholder="48500"
            />
          </Field>
          <Field
            label="Deposit"
            hint="Paid to book. The balance is due before the final day on site."
          >
            <select name="deposit" defaultValue="50" className={inputClass}>
              <option value="30">30%</option>
              <option value="50">50%</option>
              <option value="100">100% up front</option>
            </select>
          </Field>
          <Field label="Resident's first name (for the message)">
            <input name="firstName" className={inputClass} />
          </Field>
          <Field label="Resident's email (optional)" hint="Shopify can email the links too">
            <input name="email" type="email" className={inputClass} />
          </Field>
          <button type="submit" disabled={pending} className={btn.primary}>
            {pending ? "Creating links…" : "Create payment links"}
          </button>
          {state && !state.ok ? <p className="text-sm text-bad">{state.error}</p> : null}
        </form>
      </Panel>
      {state?.ok ? (
        <Panel title={`Links for ${state.reference}`}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[15px]">
            <dt className="text-ink-muted">Total</dt>
            <dd className="t-num">{rand(state.totalCents)}</dd>
            <dt className="text-ink-muted">Deposit</dt>
            <dd className="t-num">
              {rand(state.depositCents)}{" "}
              <a
                href={state.depositUrl}
                className="text-accent underline"
                target="_blank"
                rel="noreferrer"
              >
                link
              </a>
            </dd>
            {state.balanceCents > 0 ? (
              <>
                <dt className="text-ink-muted">Balance</dt>
                <dd className="t-num">
                  {rand(state.balanceCents)}{" "}
                  <a
                    href={state.balanceUrl}
                    className="text-accent underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    link
                  </a>
                </dd>
              </>
            ) : null}
          </dl>
          <label className="mt-4 flex flex-col gap-1.5 text-[15px]">
            <span className="font-medium">WhatsApp message, ready to send</span>
            <textarea
              readOnly
              value={state.message}
              rows={7}
              className={`${inputClass} h-auto py-2`}
            />
          </label>
        </Panel>
      ) : null}
    </div>
  );
}
