-- Extra development data so every screen has something on it. Never loaded in tests.
update public.estates set name = 'Midstream Estate' where id = '00000000-0000-4000-8000-000000000001';
update public.contractors set company_name = 'Reliable Plumbing', contact_name = 'Thabo M.' where id = '00000000-0000-4000-8000-0000000000c1';
update public.contractors set company_name = 'Spark Electrical' where id = '00000000-0000-4000-8000-0000000000c2';
update public.contractors set company_name = 'Gate Motors Co' where id = '00000000-0000-4000-8000-0000000000c3';
update public.technicians set full_name = 'Thabo Mokoena' where id = '00000000-0000-4000-8000-0000000000a1';
update public.technicians set full_name = 'Pieter van Wyk' where id = '00000000-0000-4000-8000-0000000000a2';
update public.technicians set full_name = 'Sipho Dlamini' where id = '00000000-0000-4000-8000-0000000000a3';
update public.homes set customer_name = 'Anna Botha', address = '14 Olive Lane, Midstream Estate' where id = '00000000-0000-4000-8000-0000000000b1';
update public.homes set customer_name = 'James Naidoo', address = '7 Rietvlei Close, Midstream Estate' where id = '00000000-0000-4000-8000-0000000000b2';

insert into public.contractors (company_name, contact_name, trades, phone, email, status, applied_note) values
  ('Highveld Solar Care', 'Lerato K.', '{Solar, inverters and batteries}', '+27 82 000 0099', 'solar@example.test', 'applied',
   E'Applied on the website.\nPublic liability insurance: yes.\nTechnicians: 3.\nEstates worked in: Midstream Hill, Blue Valley.');

insert into public.jobs (id, home_id, estate_id, trade, title, price_cents, status, shopify_order_name, customer_notes, preferred_time, created_at) values
  ('00000000-0000-4000-8000-00000000d001', '00000000-0000-4000-8000-0000000000b1', '00000000-0000-4000-8000-000000000001', 'Plumbing and geysers', 'Geyser valve replaced', 145000, 'new', '#1007', 'Water dripping from the overflow pipe on the roof since Sunday.', 'Weekday mornings', now() - interval '2 hours'),
  ('00000000-0000-4000-8000-00000000d002', '00000000-0000-4000-8000-0000000000b2', null, 'Electrical', 'Plug point fixed or added', 95000, 'new', '#1008', null, null, now() - interval '30 minutes'),
  ('00000000-0000-4000-8000-00000000d003', '00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-000000000001', 'Plumbing and geysers', 'Blocked drain cleared', 115000, 'offered', '#1005', 'Kitchen sink drains very slowly.', 'Any afternoon', now() - interval '1 day'),
  ('00000000-0000-4000-8000-00000000d004', '00000000-0000-4000-8000-0000000000b1', '00000000-0000-4000-8000-000000000001', 'Plumbing and geysers', 'Leaking tap or mixer fixed', 65000, 'accepted', '#1004', 'Shower mixer drips.', null, now() - interval '2 days'),
  ('00000000-0000-4000-8000-00000000d005', '00000000-0000-4000-8000-0000000000b1', '00000000-0000-4000-8000-000000000001', 'Plumbing and geysers', 'Geyser element and thermostat replaced', 195000, 'signed_off', '#1001', 'No hot water.', null, now() - interval '20 days');
update public.homes set access_notes = 'Two friendly dogs. Ring the side gate.' where id = '00000000-0000-4000-8000-0000000000b1';
update public.jobs set attention_reason = 'The order did not say which estate.' where id = '00000000-0000-4000-8000-00000000d002';
update public.jobs set contractor_id = '00000000-0000-4000-8000-0000000000c1', technician_id = '00000000-0000-4000-8000-0000000000a1',
  slot_start = (date_trunc('day', now() at time zone 'Africa/Johannesburg') + interval '1 day 9 hours') at time zone 'Africa/Johannesburg',
  slot_end = (date_trunc('day', now() at time zone 'Africa/Johannesburg') + interval '1 day 11 hours') at time zone 'Africa/Johannesburg'
  where id in ('00000000-0000-4000-8000-00000000d003', '00000000-0000-4000-8000-00000000d004', '00000000-0000-4000-8000-00000000d005');
update public.jobs set accepted_at = now() - interval '1 day' where id = '00000000-0000-4000-8000-00000000d004';
update public.jobs set accepted_at = now() - interval '19 days', checked_in_at = now() - interval '18 days', completed_at = now() - interval '18 days',
  signed_off_at = now() - interval '17 days', guarantee_until = (current_date - 17 + 90), rating = 5, rating_comment = 'On time and tidy.'
  where id = '00000000-0000-4000-8000-00000000d005';
insert into public.job_events (job_id, from_status, to_status, actor_type, note, created_at) values
  ('00000000-0000-4000-8000-00000000d003', 'new', 'offered', 'staff', 'Offered to Reliable Plumbing (Thabo Mokoena)', now() - interval '20 hours'),
  ('00000000-0000-4000-8000-00000000d004', 'new', 'offered', 'staff', 'Offered to Reliable Plumbing (Thabo Mokoena)', now() - interval '40 hours'),
  ('00000000-0000-4000-8000-00000000d004', 'offered', 'accepted', 'contractor', null, now() - interval '1 day'),
  ('00000000-0000-4000-8000-00000000d005', 'completed', 'signed_off', 'customer', 'Signed off by the customer', now() - interval '17 days');
insert into public.payouts (job_id, contractor_id, job_price_cents, commission_cents, amount_cents, status, created_at) values
  ('00000000-0000-4000-8000-00000000d005', '00000000-0000-4000-8000-0000000000c1', 195000, 27300, 167700, 'due', now() - interval '17 days');
