alter table public.notifications add column if not exists report_id uuid references public.reports(id);

create table if not exists public.daily_summaries (
  id uuid primary key default gen_random_uuid(), summary_date date not null unique,
  new_reports int not null default 0, resolved_reports int not null default 0,
  critical_reports int not null default 0, category_breakdown jsonb,
  ai_summary_text text not null, created_at timestamptz default now()
);
alter table public.daily_summaries enable row level security;
create policy "Authorities can view daily summaries" on public.daily_summaries for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'authority')
);

create or replace function public.notify_status_change() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    insert into public.notifications (user_id, message, report_id)
    values (new.user_id, 'Your report "' || new.title || '" is now: ' || new.status, new.id);
  end if;
  return new;
end; $$;

create or replace function public.require_authority() returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and role = 'authority') then raise exception 'Authority access required'; end if;
end; $$;

create or replace function public.analytics_category_breakdown(days_back integer default 30)
returns table(category text, count bigint) language plpgsql security definer set search_path = public as $$
begin perform public.require_authority(); return query select r.category, count(*) from public.reports r where r.created_at >= now() - make_interval(days => days_back) group by r.category order by count(*) desc; end; $$;

create or replace function public.analytics_daily_volume(days_back integer default 30)
returns table(date date, reports bigint, participation bigint) language plpgsql security definer set search_path = public as $$
begin perform public.require_authority(); return query
  select d::date, count(distinct r.id), count(distinct s.user_id) + count(distinct c.id) + count(distinct v.user_id)
  from generate_series(current_date - (days_back - 1), current_date, interval '1 day') d
  left join public.reports r on r.created_at::date = d::date
  left join public.supports s on s.report_id = r.id and s.created_at::date = d::date
  left join public.comments c on c.report_id = r.id and c.created_at::date = d::date
  left join public.verifications v on v.report_id = r.id and v.created_at::date = d::date
  group by d order by d;
end; $$;

create or replace function public.analytics_resolution_rate(days_back integer default 30)
returns table(total bigint, resolved bigint) language plpgsql security definer set search_path = public as $$
begin perform public.require_authority(); return query select count(*), count(*) filter (where status = 'Resolved') from public.reports where created_at >= now() - make_interval(days => days_back); end; $$;
