-- Core schema for Estate Home Care (SPEC.md section 4).
-- Money is integer cents (ZAR). Timestamps are UTC.
-- Row Level Security is switched on for every table here with no policies,
-- so nothing is readable through the API until task T03 adds the policies.

-- Tokens for customer and home links: 32 random bytes, URL-safe base64 (SPEC.md section 11).
create or replace function public.new_url_token()
returns text
language sql
volatile
set search_path = ''
as $$
  select replace(replace(rtrim(encode(extensions.gen_random_bytes(32), 'base64'), '='), '+', '-'), '/', '_');
$$;

create type public.contractor_status as enum ('applied', 'active', 'suspended');
create type public.user_role as enum ('staff', 'contractor');
create type public.credential_type as enum ('insurance', 'trade_registration', 'gate_registration');
create type public.job_status as enum (
  'new', 'offered', 'accepted', 'in_progress', 'awaiting_extra_payment',
  'completed', 'disputed', 'signed_off', 'cancelled'
);
create type public.photo_kind as enum ('customer', 'before', 'after');
create type public.actor_type as enum ('system', 'staff', 'contractor', 'customer');
create type public.payout_status as enum ('due', 'paid');

create table public.estates (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null unique,
  work_days int[] not null default '{1,2,3,4,5}',
  work_start time not null default '07:30',
  work_end time not null default '17:00',
  constraint estates_work_days_valid check (work_days <@ array[1,2,3,4,5,6,7] and cardinality(work_days) > 0),
  constraint estates_work_hours_valid check (work_start < work_end)
);

create table public.homes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  estate_id uuid not null references public.estates (id) on delete restrict,
  address text not null,
  stand_number text,
  access_notes text,
  shopify_customer_id text,
  customer_name text,
  customer_phone text,
  customer_email text,
  member_until date,
  home_token text not null unique default public.new_url_token()
);
create index homes_estate_id_idx on public.homes (estate_id);
create index homes_shopify_customer_id_idx on public.homes (shopify_customer_id);

create table public.contractors (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  company_name text not null,
  trades text[] not null default '{}',
  phone text,
  email text,
  bank_name text,
  bank_account text,
  bank_branch text,
  status public.contractor_status not null default 'applied',
  rating numeric(3, 2) check (rating is null or rating between 1 and 5)
);

create table public.technicians (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  contractor_id uuid not null references public.contractors (id) on delete cascade,
  full_name text not null,
  phone text,
  active boolean not null default true
);
create index technicians_contractor_id_idx on public.technicians (contractor_id);

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  role public.user_role not null,
  contractor_id uuid references public.contractors (id) on delete restrict,
  constraint profiles_contractor_role check (
    (role = 'contractor' and contractor_id is not null) or (role = 'staff' and contractor_id is null)
  )
);
create index profiles_contractor_id_idx on public.profiles (contractor_id);

create table public.credentials (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  contractor_id uuid not null references public.contractors (id) on delete cascade,
  technician_id uuid references public.technicians (id) on delete cascade,
  estate_id uuid references public.estates (id) on delete cascade,
  type public.credential_type not null,
  reference text not null,
  expires_on date not null,
  document_path text,
  verified_by uuid references auth.users (id) on delete set null,
  verified_at timestamptz,
  -- insurance and trade registration belong to the company; gate registration to one technician at one estate.
  constraint credentials_owner_shape check (
    (type in ('insurance', 'trade_registration') and technician_id is null and estate_id is null)
    or (type = 'gate_registration' and technician_id is not null and estate_id is not null)
  )
);
create index credentials_contractor_id_idx on public.credentials (contractor_id);
create index credentials_technician_id_idx on public.credentials (technician_id);
create index credentials_estate_id_idx on public.credentials (estate_id);

create sequence public.job_ref_seq start 1001;

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  ref text not null unique default ('HC-' || nextval('public.job_ref_seq')::text),
  shopify_order_id text,
  shopify_line_item_id text,
  shopify_order_name text,
  home_id uuid not null references public.homes (id) on delete restrict,
  estate_id uuid not null references public.estates (id) on delete restrict,
  trade text not null,
  title text not null,
  scope text,
  price_cents integer not null check (price_cents >= 0),
  status public.job_status not null default 'new',
  contractor_id uuid references public.contractors (id) on delete restrict,
  technician_id uuid references public.technicians (id) on delete restrict,
  slot_start timestamptz,
  slot_end timestamptz,
  customer_token text not null unique default public.new_url_token(),
  customer_notes text,
  preferred_time text,
  rating integer check (rating is null or rating between 1 and 5),
  rating_comment text,
  completed_at timestamptz,
  signed_off_at timestamptz,
  guarantee_until date,
  parent_job_id uuid references public.jobs (id) on delete restrict,
  -- A repeated webhook must never create a second job (SPEC.md section 4).
  constraint jobs_shopify_line_unique unique (shopify_order_id, shopify_line_item_id),
  constraint jobs_slot_order check (slot_start is null or slot_end is null or slot_start < slot_end)
);
alter sequence public.job_ref_seq owned by public.jobs.ref;
create index jobs_status_idx on public.jobs (status);
create index jobs_contractor_id_idx on public.jobs (contractor_id);
create index jobs_home_id_idx on public.jobs (home_id);
create index jobs_estate_id_idx on public.jobs (estate_id);
create index jobs_technician_id_idx on public.jobs (technician_id);
create index jobs_parent_job_id_idx on public.jobs (parent_job_id);

create table public.job_photos (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  kind public.photo_kind not null,
  path text not null unique
);
create index job_photos_job_id_idx on public.job_photos (job_id);

create table public.job_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  from_status public.job_status,
  to_status public.job_status not null,
  actor_type public.actor_type not null,
  actor_id uuid,
  note text
);
create index job_events_job_id_idx on public.job_events (job_id, created_at);

create table public.payouts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  job_id uuid not null unique references public.jobs (id) on delete restrict,
  contractor_id uuid not null references public.contractors (id) on delete restrict,
  job_price_cents integer not null check (job_price_cents > 0),
  commission_cents integer not null check (commission_cents >= 0),
  amount_cents integer not null check (amount_cents >= 0),
  status public.payout_status not null default 'due',
  paid_at timestamptz,
  batch_ref text,
  constraint payouts_amount_adds_up check (commission_cents + amount_cents = job_price_cents),
  constraint payouts_paid_shape check ((status = 'paid') = (paid_at is not null))
);
create index payouts_contractor_id_idx on public.payouts (contractor_id);
create index payouts_status_idx on public.payouts (status);

-- Deny by default. Policies arrive in T03.
alter table public.estates enable row level security;
alter table public.homes enable row level security;
alter table public.contractors enable row level security;
alter table public.technicians enable row level security;
alter table public.profiles enable row level security;
alter table public.credentials enable row level security;
alter table public.jobs enable row level security;
alter table public.job_photos enable row level security;
alter table public.job_events enable row level security;
alter table public.payouts enable row level security;
