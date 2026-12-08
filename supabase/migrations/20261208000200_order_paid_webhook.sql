-- Order-paid webhook (TASKS.md T06, SPEC.md section 9).
--
-- An order without a known estate still becomes a job: estate_id stays empty and
-- attention_reason tells staff why, so nothing a customer paid for is dropped.

alter table public.homes alter column estate_id drop not null;
alter table public.jobs alter column estate_id drop not null;
alter table public.jobs add column attention_reason text;
create index jobs_attention_idx on public.jobs (created_at) where attention_reason is not null;

-- One row per Shopify order handled. Makes the webhook idempotent as a whole,
-- including membership and extra-work payments, not only job creation.
create table public.shopify_orders (
  order_id text primary key,
  order_name text,
  processed_at timestamptz not null default now(),
  summary jsonb not null default '{}'
);
alter table public.shopify_orders enable row level security;
create policy shopify_orders_staff_select on public.shopify_orders for select to authenticated
  using ((select app_private.is_staff()));

/*
 * Applies one paid order in a single transaction. Called only by the webhook route with the
 * service role, after the signature check. p_order is the normalised order built in
 * lib/shopify/orders.ts:
 *   { order_id, order_name, estate, customer: {shopify_id, name, email, phone},
 *     address, services: [{line_item_id, trade, title, price_cents}],
 *     membership: bool, extra: {job_ref, amount_cents} | null }
 * Returns a summary: { duplicate, home_id, job_ids, membership_until, extra_job_id, attention }.
 */
create or replace function public.process_paid_order(p_order jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_order_id text := p_order ->> 'order_id';
  v_estate_name text := nullif(trim(p_order ->> 'estate'), '');
  v_estate_id uuid;
  v_attention text;
  v_address text := nullif(trim(p_order ->> 'address'), '');
  v_customer jsonb := coalesce(p_order -> 'customer', '{}');
  v_home_id uuid;
  v_job_id uuid;
  v_job_ids uuid[] := '{}';
  v_line jsonb;
  v_member_until date;
  v_extra jsonb := p_order -> 'extra';
  v_extra_job_id uuid;
  v_summary jsonb;
begin
  if v_order_id is null or v_order_id = '' then
    raise exception 'order_id is required';
  end if;

  -- Idempotency: the first delivery claims the order; any repeat returns at once.
  insert into public.shopify_orders (order_id, order_name)
  values (v_order_id, p_order ->> 'order_name')
  on conflict (order_id) do nothing;
  if not found then
    return jsonb_build_object('duplicate', true);
  end if;

  if v_estate_name is null then
    v_attention := 'No estate on the order';
  else
    select e.id into v_estate_id from public.estates e where lower(e.name) = lower(v_estate_name);
    if v_estate_id is null then
      v_attention := format('Unknown estate "%s" on the order', v_estate_name);
    end if;
  end if;

  -- Find or create the home: same customer (or email) and the same address.
  if jsonb_array_length(coalesce(p_order -> 'services', '[]')) > 0 or (p_order ->> 'membership')::boolean then
    if v_address is null then
      v_attention := coalesce(v_attention || '; ', '') || 'No address on the order';
      v_address := 'Address missing (order ' || coalesce(p_order ->> 'order_name', v_order_id) || ')';
    end if;

    select h.id into v_home_id
      from public.homes h
     where lower(h.address) = lower(v_address)
       and (
         (v_customer ->> 'shopify_id' is not null and h.shopify_customer_id = v_customer ->> 'shopify_id')
         or (v_customer ->> 'email' is not null and lower(h.customer_email) = lower(v_customer ->> 'email'))
       )
     order by h.created_at
     limit 1;

    if v_home_id is null then
      insert into public.homes (estate_id, address, shopify_customer_id, customer_name, customer_phone, customer_email)
      values (v_estate_id, v_address, v_customer ->> 'shopify_id', v_customer ->> 'name',
              v_customer ->> 'phone', v_customer ->> 'email')
      returning id into v_home_id;
    else
      update public.homes h set
        estate_id = coalesce(h.estate_id, v_estate_id),
        shopify_customer_id = coalesce(h.shopify_customer_id, v_customer ->> 'shopify_id'),
        customer_name = coalesce(h.customer_name, v_customer ->> 'name'),
        customer_phone = coalesce(h.customer_phone, v_customer ->> 'phone'),
        customer_email = coalesce(h.customer_email, v_customer ->> 'email')
      where h.id = v_home_id
      returning h.estate_id into v_estate_id;
    end if;
  end if;

  -- One job per service line.
  for v_line in select * from jsonb_array_elements(coalesce(p_order -> 'services', '[]'))
  loop
    insert into public.jobs (shopify_order_id, shopify_line_item_id, shopify_order_name, home_id, estate_id,
                             trade, title, price_cents, status, attention_reason)
    values (v_order_id, v_line ->> 'line_item_id', p_order ->> 'order_name', v_home_id, v_estate_id,
            v_line ->> 'trade', v_line ->> 'title', (v_line ->> 'price_cents')::integer, 'new',
            case when v_estate_id is null then v_attention else nullif(v_attention, '') end)
    on conflict (shopify_order_id, shopify_line_item_id) do nothing
    returning id into v_job_id;
    if v_job_id is not null then
      v_job_ids := v_job_ids || v_job_id;
      insert into public.job_events (job_id, from_status, to_status, actor_type, note)
      values (v_job_id, null, 'new', 'system', 'Created from Shopify order ' || coalesce(p_order ->> 'order_name', v_order_id));
    end if;
    v_job_id := null;
  end loop;

  -- Membership: one year from today, or from the current end date if still active.
  if (p_order ->> 'membership')::boolean then
    update public.homes h
       set member_until = greatest(coalesce(h.member_until, current_date), current_date) + interval '1 year'
     where h.id = v_home_id
     returning h.member_until into v_member_until;
  end if;

  -- Payment for extra work on an existing job.
  if v_extra is not null and v_extra ->> 'job_ref' is not null then
    update public.jobs j
       set status = 'in_progress',
           price_cents = j.price_cents + (v_extra ->> 'amount_cents')::integer
     where j.ref = v_extra ->> 'job_ref' and j.status = 'awaiting_extra_payment'
     returning j.id into v_extra_job_id;
    if v_extra_job_id is not null then
      insert into public.job_events (job_id, from_status, to_status, actor_type, note)
      values (v_extra_job_id, 'awaiting_extra_payment', 'in_progress', 'system',
              format('Extra work paid: %s cents, order %s', v_extra ->> 'amount_cents', coalesce(p_order ->> 'order_name', v_order_id)));
    else
      v_attention := coalesce(v_attention || '; ', '') ||
        format('Extra-work payment for %s, but that job is not waiting for payment', v_extra ->> 'job_ref');
    end if;
  end if;

  v_summary := jsonb_build_object(
    'duplicate', false,
    'home_id', v_home_id,
    'job_ids', to_jsonb(v_job_ids),
    'membership_until', v_member_until,
    'extra_job_id', v_extra_job_id,
    'attention', v_attention
  );
  update public.shopify_orders set summary = v_summary where order_id = v_order_id;
  return v_summary;
end;
$$;

revoke all on function public.process_paid_order(jsonb) from public, anon, authenticated;
grant execute on function public.process_paid_order(jsonb) to service_role;
