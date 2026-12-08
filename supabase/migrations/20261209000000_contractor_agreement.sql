-- Business model review (9 Dec 2026): contractors accept the contractor agreement, including the
-- non-solicitation clause, when they apply and before their first job. The timestamp is the record.
alter table public.contractors add column agreement_accepted_at timestamptz;
comment on column public.contractors.agreement_accepted_at is
  'When the contractor business accepted the contractor agreement (/contractors/agreement).';
