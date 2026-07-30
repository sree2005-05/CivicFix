-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Profiles Table
create table public.profiles (
  id uuid references auth.users(id) primary key,
  name text,
  role text default 'resident' check (role in ('resident', 'authority')),
  avatar_url text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view all profiles"
  on public.profiles for select using (true);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Trigger to auto-create profile on auth signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', 'Resident User'));
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Reports Table
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) not null,
  image_url text not null,
  title text not null,
  description text not null,
  category text not null check (category in
    ('Roads','Sanitation','Electricity','Water Supply','Public Safety','Parks','Disaster Management','Others')),
  priority text not null check (priority in ('Low','Medium','High','Critical')) default 'Medium',
  department text,
  status text not null default 'Reported' check (status in
    ('Reported','Under Review','In Progress','Resolved')),
  ai_confidence numeric,          -- nullable, populated in Stage 2
  latitude double precision,
  longitude double precision,
  created_at timestamptz default now()
);

alter table public.reports enable row level security;

create policy "Anyone can view reports"
  on public.reports for select using (true);

create policy "Users can insert own reports"
  on public.reports for insert with check (auth.uid() = user_id);

create policy "Owners can update own report content"
  on public.reports for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Authorities can update any report"
  on public.reports for update
  using (
    exists (select 1 from public.profiles where profiles.id = auth.uid() and profiles.role = 'authority')
  )
  with check (
    exists (select 1 from public.profiles where profiles.id = auth.uid() and profiles.role = 'authority')
  );

create or replace function public.prevent_non_authority_status_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status and not exists (
    select 1 from public.profiles where id = auth.uid() and role = 'authority'
  ) then
    raise exception 'Only authority users can change a report status';
  end if;
  return new;
end;
$$;

create trigger enforce_report_status_authority
  before update on public.reports
  for each row execute procedure public.prevent_non_authority_status_change();

-- 3. Supports Table (Placeholder Schema)
create table public.supports (
  user_id uuid references public.profiles(id),
  report_id uuid references public.reports(id),
  created_at timestamptz default now(),
  primary key (user_id, report_id)
);

alter table public.supports enable row level security;
create policy "Users manage own supports" on public.supports for all using (auth.uid() = user_id);

-- 4. Comments Table (Placeholder Schema)
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id),
  report_id uuid references public.reports(id),
  comment text not null,
  created_at timestamptz default now()
);

alter table public.comments enable row level security;
create policy "Users manage own comments" on public.comments for all using (auth.uid() = user_id);

-- 5. Notifications Table (Placeholder Schema)
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id),
  message text not null,
  is_read boolean default false,
  created_at timestamptz default now()
);

alter table public.notifications enable row level security;
create policy "Users view own notifications" on public.notifications for select using (auth.uid() = user_id);
create policy "Users can mark own notifications read" on public.notifications for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.notify_status_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    insert into public.notifications (user_id, message)
    values (new.user_id, 'Your report "' || new.title || '" is now: ' || new.status);
  end if;
  return new;
end;
$$;

create trigger on_report_status_change
  after update on public.reports
  for each row execute procedure public.notify_status_change();

-- 6. Storage Bucket and Policies
insert into storage.buckets (id, name, public)
values ('report-images', 'report-images', true)
on conflict (id) do nothing;

-- Policy to allow authenticated users to upload to their own folder in report-images
create policy "Allow authenticated users to upload to their own folder"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'report-images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy to allow anyone to select/view images in the public bucket
create policy "Allow public read access to report-images"
on storage.objects for select
to public
using (bucket_id = 'report-images');

-- Policy to allow users to delete their own uploaded images
create policy "Allow users to delete their own uploads"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'report-images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
