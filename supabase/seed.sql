-- Development and test data (TASKS.md T02). Fixed ids so tests can refer to them.
-- Expiry dates are relative to today so the seed stays valid.

insert into public.estates (id, name, work_days, work_start, work_end) values
  ('00000000-0000-4000-8000-000000000001', 'Midlands', '{1,2,3,4,5,6}', '07:30', '17:00');

insert into public.contractors (id, company_name, trades, phone, email, bank_name, bank_account, bank_branch, status) values
  ('00000000-0000-4000-8000-0000000000c1', 'Reliable Plumbing (test)', '{Plumbing,Plumbing and geysers}', '+27 82 000 0001', 'plumbing@example.test', 'Test Bank', '0000000001', '000001', 'active'),
  ('00000000-0000-4000-8000-0000000000c2', 'Spark Electrical (test)', '{Electrical}', '+27 82 000 0002', 'electrical@example.test', 'Test Bank', '0000000002', '000001', 'active'),
  ('00000000-0000-4000-8000-0000000000c3', 'Gate Motors Co (test)', '{Gate and garage motors}', '+27 82 000 0003', 'gates@example.test', 'Test Bank', '0000000003', '000001', 'active');
update public.contractors set agreement_accepted_at = now() where status = 'active';

insert into public.technicians (id, contractor_id, full_name, phone, active) values
  ('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000c1', 'Test Technician One', '+27 82 000 1001', true),
  ('00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000000c2', 'Test Technician Two', '+27 82 000 1002', true),
  ('00000000-0000-4000-8000-0000000000a3', '00000000-0000-4000-8000-0000000000c3', 'Test Technician Three', '+27 82 000 1003', true);

-- c1: fully valid. c2: insurance expired. c3: no gate registration.
insert into public.credentials (contractor_id, technician_id, estate_id, type, reference, expires_on) values
  ('00000000-0000-4000-8000-0000000000c1', null, null, 'insurance', 'INS-C1', current_date + 200),
  ('00000000-0000-4000-8000-0000000000c1', null, null, 'trade_registration', 'REG-C1', current_date + 300),
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-000000000001', 'gate_registration', 'GATE-A1', current_date + 120),
  ('00000000-0000-4000-8000-0000000000c2', null, null, 'insurance', 'INS-C2', current_date - 10),
  ('00000000-0000-4000-8000-0000000000c2', null, null, 'trade_registration', 'REG-C2', current_date + 300),
  ('00000000-0000-4000-8000-0000000000c2', '00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-000000000001', 'gate_registration', 'GATE-A2', current_date + 120),
  ('00000000-0000-4000-8000-0000000000c3', null, null, 'insurance', 'INS-C3', current_date + 200),
  ('00000000-0000-4000-8000-0000000000c3', null, null, 'trade_registration', 'REG-C3', current_date + 300);

insert into public.homes (id, estate_id, address, stand_number, access_notes, customer_name, customer_phone, customer_email, member_until) values
  ('00000000-0000-4000-8000-0000000000b1', '00000000-0000-4000-8000-000000000001', '1 Test Street, Midlands', '1001', 'Dogs in the back garden', 'Test Resident One', '+27 82 000 2001', 'resident1@example.test', current_date + 200),
  ('00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-000000000001', '2 Test Street, Midlands', '1002', null, 'Test Resident Two', '+27 82 000 2002', 'resident2@example.test', null);

-- Sign-in users for development and tests only. Password for all: "local-dev-only-password".
-- These exist only in local databases; production users are created by the owner (TASKS.md H5).
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change)
select '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email,
  extensions.crypt('local-dev-only-password', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
from (values
  ('00000000-0000-4000-8000-0000000000e0'::uuid, 'staff@example.test'),
  ('00000000-0000-4000-8000-0000000000e1'::uuid, 'contractor1@example.test'),
  ('00000000-0000-4000-8000-0000000000e2'::uuid, 'contractor2@example.test'),
  ('00000000-0000-4000-8000-0000000000e3'::uuid, 'contractor3@example.test')
) as u(id, email);

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), u.id, u.id::text,
  jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
  'email', now(), now(), now()
from auth.users u where u.email like '%@example.test';

insert into public.profiles (user_id, role, contractor_id) values
  ('00000000-0000-4000-8000-0000000000e0', 'staff', null),
  ('00000000-0000-4000-8000-0000000000e1', 'contractor', '00000000-0000-4000-8000-0000000000c1'),
  ('00000000-0000-4000-8000-0000000000e2', 'contractor', '00000000-0000-4000-8000-0000000000c2'),
  ('00000000-0000-4000-8000-0000000000e3', 'contractor', '00000000-0000-4000-8000-0000000000c3');
