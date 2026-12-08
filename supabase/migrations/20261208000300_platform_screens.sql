-- Platform screens (TASKS.md T07 to T17): contractor applications from the website, job
-- timestamps for the timeline, and private storage for job photos and credential documents.

alter table public.contractors
  add column contact_name text,
  add column applied_note text;

alter table public.jobs
  add column accepted_at timestamptz,
  add column checked_in_at timestamptz,
  add column dispute_note text;

-- Private buckets. Files are read and written only by server code with the service role,
-- after the app has checked who is asking; nobody gets a storage policy, so direct access is denied.
-- Skipped where Supabase Storage is absent (the plain-Postgres test shim).
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'storage' and table_name = 'buckets') then
    insert into storage.buckets (id, name, public)
    values ('job-photos', 'job-photos', false), ('credential-documents', 'credential-documents', false)
    on conflict (id) do nothing;
  end if;
end $$;
