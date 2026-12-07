-- Roles and Row Level Security (TASKS.md T03, SPEC.md rule 10 and section 11).
--
-- Access rules
-- | Table        | staff         | contractor (signed in)                         | anon |
-- | estates      | all           | select                                         | none |
-- | homes        | all           | select homes of jobs assigned to own company   | none |
-- | contractors  | all           | select own company                             | none |
-- | technicians  | all           | select own company's                           | none |
-- | profiles     | all           | select own row                                 | none |
-- | credentials  | all           | select own company's                           | none |
-- | jobs         | all           | select jobs assigned to own company            | none |
-- | job_photos   | all           | select photos of own jobs                      | none |
-- | job_events   | all           | select events of own jobs                      | none |
-- | payouts      | all           | select own company's                           | none |
--
-- Contractors have no direct write access. Their actions (accept, check in, photos, complete)
-- go through server code that checks the rules and calls transitionJob (later tasks).
-- Customers never sign in: their pages read by secret token on the server.

-- Helper functions live in a schema the API does not expose, so they cannot be called over the Data API.
create schema if not exists app_private;
revoke all on schema app_private from public;
grant usage on schema app_private to authenticated;

create or replace function app_private.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.user_id = (select auth.uid()) and p.role = 'staff'
  );
$$;

create or replace function app_private.my_contractor_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select p.contractor_id from public.profiles p
  where p.user_id = (select auth.uid()) and p.role = 'contractor';
$$;

revoke all on function app_private.is_staff() from public;
revoke all on function app_private.my_contractor_id() from public;
grant execute on function app_private.is_staff() to authenticated;
grant execute on function app_private.my_contractor_id() to authenticated;

-- Anonymous visitors get nothing from any table.
revoke all on all tables in schema public from anon;

-- Staff: everything.
create policy estates_staff_all on public.estates for all to authenticated
  using ((select app_private.is_staff())) with check ((select app_private.is_staff()));
create policy homes_staff_all on public.homes for all to authenticated
  using ((select app_private.is_staff())) with check ((select app_private.is_staff()));
create policy contractors_staff_all on public.contractors for all to authenticated
  using ((select app_private.is_staff())) with check ((select app_private.is_staff()));
create policy technicians_staff_all on public.technicians for all to authenticated
  using ((select app_private.is_staff())) with check ((select app_private.is_staff()));
create policy profiles_staff_all on public.profiles for all to authenticated
  using ((select app_private.is_staff())) with check ((select app_private.is_staff()));
create policy credentials_staff_all on public.credentials for all to authenticated
  using ((select app_private.is_staff())) with check ((select app_private.is_staff()));
create policy jobs_staff_all on public.jobs for all to authenticated
  using ((select app_private.is_staff())) with check ((select app_private.is_staff()));
create policy job_photos_staff_all on public.job_photos for all to authenticated
  using ((select app_private.is_staff())) with check ((select app_private.is_staff()));
create policy job_events_staff_all on public.job_events for all to authenticated
  using ((select app_private.is_staff())) with check ((select app_private.is_staff()));
create policy payouts_staff_all on public.payouts for all to authenticated
  using ((select app_private.is_staff())) with check ((select app_private.is_staff()));

-- Everyone signed in: own profile, and the list of estates.
create policy profiles_select_own on public.profiles for select to authenticated
  using (user_id = (select auth.uid()));
create policy estates_select_signed_in on public.estates for select to authenticated
  using (true);

-- Contractors: own company only, read only.
create policy contractors_select_own on public.contractors for select to authenticated
  using (id = (select app_private.my_contractor_id()));
create policy technicians_select_own on public.technicians for select to authenticated
  using (contractor_id = (select app_private.my_contractor_id()));
create policy credentials_select_own on public.credentials for select to authenticated
  using (contractor_id = (select app_private.my_contractor_id()));
create policy jobs_select_own on public.jobs for select to authenticated
  using (contractor_id = (select app_private.my_contractor_id()));
create policy payouts_select_own on public.payouts for select to authenticated
  using (contractor_id = (select app_private.my_contractor_id()));
create policy job_photos_select_own on public.job_photos for select to authenticated
  using (exists (
    select 1 from public.jobs j
    where j.id = job_photos.job_id and j.contractor_id = (select app_private.my_contractor_id())
  ));
create policy job_events_select_own on public.job_events for select to authenticated
  using (exists (
    select 1 from public.jobs j
    where j.id = job_events.job_id and j.contractor_id = (select app_private.my_contractor_id())
  ));
create policy homes_select_for_own_jobs on public.homes for select to authenticated
  using (exists (
    select 1 from public.jobs j
    where j.home_id = homes.id and j.contractor_id = (select app_private.my_contractor_id())
  ));

-- Every column a policy filters on that was not already indexed.
create index if not exists profiles_user_id_role_idx on public.profiles (user_id, role);
