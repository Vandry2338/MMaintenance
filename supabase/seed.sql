-- Development and test data (TASKS.md T02). Fixed ids so tests can refer to them.
-- Expiry dates are relative to today so the seed stays valid.

insert into public.estates (id, name, work_days, work_start, work_end) values
  ('00000000-0000-4000-8000-000000000001', 'Midlands', '{1,2,3,4,5,6}', '07:30', '17:00');

insert into public.contractors (id, company_name, trades, phone, email, bank_name, bank_account, bank_branch, status) values
  ('00000000-0000-4000-8000-0000000000c1', 'Reliable Plumbing (test)', '{Plumbing}', '+27 82 000 0001', 'plumbing@example.test', 'Test Bank', '0000000001', '000001', 'active'),
  ('00000000-0000-4000-8000-0000000000c2', 'Spark Electrical (test)', '{Electrical}', '+27 82 000 0002', 'electrical@example.test', 'Test Bank', '0000000002', '000001', 'active'),
  ('00000000-0000-4000-8000-0000000000c3', 'Gate Motors Co (test)', '{Gate and garage motors}', '+27 82 000 0003', 'gates@example.test', 'Test Bank', '0000000003', '000001', 'active');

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
