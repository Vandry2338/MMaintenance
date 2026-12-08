-- Customer terms (9 Dec 2026): a late cancellation keeps a trip fee. Staff see what to refund.
alter table public.jobs
  add column cancel_fee_cents integer check (cancel_fee_cents is null or cancel_fee_cents >= 0),
  add column refund_cents integer check (refund_cents is null or refund_cents >= 0);
comment on column public.jobs.cancel_fee_cents is 'Kept on cancellation (lib/jobs/rules.ts cancellationCharge).';
comment on column public.jobs.refund_cents is 'To refund in Shopify after cancellation.';
