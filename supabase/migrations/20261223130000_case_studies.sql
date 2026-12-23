-- Editable case studies (/work/<slug>), managed from the admin dashboard.
-- Safe to run more than once. No seed rows: add real case studies from the admin.
create table if not exists public.case_studies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  -- Only enabled case studies are public.
  enabled boolean not null default false,
  title text not null,
  client text not null default '',
  sector text not null default '',
  tagline text not null default '',
  year text not null default '',
  services jsonb not null default '[]'::jsonb,      -- string[] chips, e.g. "CMS", "Database", "Security"
  hero_image text,
  live_url text not null default '' check (live_url = '' or live_url ~* '^https?://'),
  overview jsonb not null default '[]'::jsonb,      -- string[] paragraphs
  challenge jsonb not null default '[]'::jsonb,     -- string[] paragraphs
  solution jsonb not null default '[]'::jsonb,      -- string[] paragraphs
  capabilities jsonb not null default '[]'::jsonb,  -- {title, text}[]  what we built / how it is secured
  results jsonb not null default '[]'::jsonb,       -- {value, label}[]
  stack jsonb not null default '[]'::jsonb,         -- string[]
  gallery jsonb not null default '[]'::jsonb,       -- string[]
  quote text not null default '',
  quote_author text not null default '',
  quote_role text not null default '',
  seo_description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.case_studies enable row level security;

drop policy if exists "Public can view enabled case studies" on public.case_studies;
create policy "Public can view enabled case studies"
  on public.case_studies
  for select
  to anon, authenticated
  using (enabled = true or private.is_admin((select auth.uid())));

drop policy if exists "Admins insert case studies" on public.case_studies;
create policy "Admins insert case studies"
  on public.case_studies
  for insert
  to authenticated
  with check (private.is_admin((select auth.uid())));

drop policy if exists "Admins update case studies" on public.case_studies;
create policy "Admins update case studies"
  on public.case_studies
  for update
  to authenticated
  using (private.is_admin((select auth.uid())))
  with check (private.is_admin((select auth.uid())));

drop policy if exists "Admins delete case studies" on public.case_studies;
create policy "Admins delete case studies"
  on public.case_studies
  for delete
  to authenticated
  using (private.is_admin((select auth.uid())));
