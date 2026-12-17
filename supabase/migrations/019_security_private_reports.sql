-- Moderation reports are read only by admin screens. Keep the user submission flow.
begin;
drop policy if exists "reports are readable by everyone" on public.reports;
drop policy if exists "admins can read moderation reports" on public.reports;
drop policy if exists "moderation report visibility guard" on public.reports;
create policy "admins can read moderation reports"
  on public.reports for select to authenticated
  using ((select public.is_admin()));
-- Defense in depth if another permissive policy is later added.
create policy "moderation report visibility guard"
  on public.reports as restrictive for select to public
  using ((select public.is_admin()));
-- A reporter may submit a report, but only admins may set moderation fields.
drop policy if exists "report submission integrity guard" on public.reports;
create policy "report submission integrity guard"
  on public.reports as restrictive for insert to authenticated
  with check (
    status = 'pending' and admin_note is null and
    reviewed_by is null and reviewed_at is null
  );
commit;
