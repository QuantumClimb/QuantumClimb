-- On/off switches for parts of the public site, managed from the admin "Visibility" tab.
-- Safe to run more than once: existing settings are never overwritten.
create table if not exists public.site_visibility (
  key text primary key,
  visible boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.site_visibility enable row level security;

drop policy if exists "Public can view site visibility" on public.site_visibility;
create policy "Public can view site visibility"
  on public.site_visibility
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins insert site visibility" on public.site_visibility;
create policy "Admins insert site visibility"
  on public.site_visibility
  for insert
  to authenticated
  with check (private.is_admin((select auth.uid())));

drop policy if exists "Admins update site visibility" on public.site_visibility;
create policy "Admins update site visibility"
  on public.site_visibility
  for update
  to authenticated
  using (private.is_admin((select auth.uid())))
  with check (private.is_admin((select auth.uid())));

grant select on public.site_visibility to anon, authenticated;
grant insert, update on public.site_visibility to authenticated;

insert into public.site_visibility (key, visible)
values ('work', false), ('web-dev', true), ('ai-video', true), ('ai-dubbing', true)
on conflict (key) do nothing;
