-- Editable front page text and image links, managed from the admin "Front Page" tab.
-- Image files live in Supabase Storage; only their URLs are stored here.
-- No seed rows: the site shows its built-in text until a section is saved. Safe to run more than once.
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

drop policy if exists "Public can view site content" on public.site_content;
create policy "Public can view site content"
  on public.site_content
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins insert site content" on public.site_content;
create policy "Admins insert site content"
  on public.site_content
  for insert
  to authenticated
  with check (private.is_admin((select auth.uid())));

drop policy if exists "Admins update site content" on public.site_content;
create policy "Admins update site content"
  on public.site_content
  for update
  to authenticated
  using (private.is_admin((select auth.uid())))
  with check (private.is_admin((select auth.uid())));

grant select on public.site_content to anon, authenticated;
grant insert, update on public.site_content to authenticated;
