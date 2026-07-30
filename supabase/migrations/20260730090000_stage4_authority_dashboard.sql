-- Stage 4: server-enforced authority workflow and notification audit trail.
drop policy if exists "Users can update own reports" on public.reports;

create policy "Owners can update own report content"
  on public.reports for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Authorities can update any report"
  on public.reports for update
  using (exists (select 1 from public.profiles where profiles.id = auth.uid() and profiles.role = 'authority'))
  with check (exists (select 1 from public.profiles where profiles.id = auth.uid() and profiles.role = 'authority'));

-- RLS is row-level; this trigger makes status ownership explicit at the column level.
create or replace function public.prevent_non_authority_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status and not exists (
    select 1 from public.profiles where id = auth.uid() and role = 'authority'
  ) then
    raise exception 'Only authority users can change a report status';
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_report_status_authority on public.reports;
create trigger enforce_report_status_authority
  before update on public.reports
  for each row execute procedure public.prevent_non_authority_status_change();

create or replace function public.notify_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status then
    insert into public.notifications (user_id, message)
    values (new.user_id, 'Your report "' || new.title || '" is now: ' || new.status);
  end if;
  return new;
end;
$$;

drop trigger if exists on_report_status_change on public.reports;
create trigger on_report_status_change
  after update on public.reports
  for each row execute procedure public.notify_status_change();
