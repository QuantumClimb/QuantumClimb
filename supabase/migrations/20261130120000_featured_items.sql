-- Featured items for the home page hero carousel (managed from the admin dashboard).
create table if not exists public.featured_items (
  id uuid primary key default gen_random_uuid(),
  eyebrow text,
  title text not null,
  description text,
  image_url text,
  -- Optional YouTube link: when image_url is empty, the slide uses this video's thumbnail.
  video_url text,
  cta_label text not null default 'VIEW NOW',
  -- Either an internal page key (e.g. 'ai-video', 'web-dev') or a full URL / path.
  link_target text not null default 'home',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.featured_items enable row level security;

drop policy if exists "Public can view published featured items" on public.featured_items;
create policy "Public can view published featured items"
  on public.featured_items
  for select
  to anon, authenticated
  using (is_published = true or private.is_admin((select auth.uid())));

drop policy if exists "Admins insert featured items" on public.featured_items;
create policy "Admins insert featured items"
  on public.featured_items
  for insert
  to authenticated
  with check (private.is_admin((select auth.uid())));

drop policy if exists "Admins update featured items" on public.featured_items;
create policy "Admins update featured items"
  on public.featured_items
  for update
  to authenticated
  using (private.is_admin((select auth.uid())))
  with check (private.is_admin((select auth.uid())));

drop policy if exists "Admins delete featured items" on public.featured_items;
create policy "Admins delete featured items"
  on public.featured_items
  for delete
  to authenticated
  using (private.is_admin((select auth.uid())));

-- Seed the first three slides (only when the table is empty).
insert into public.featured_items (eyebrow, title, description, image_url, video_url, cta_label, link_target, sort_order)
select * from (values
  ('AI VIDEO', 'MAHARAJA CITY',
   'An AI-made film from the Quantum Climb showcase. Watch it, then see what we can create for your brand.',
   null, 'https://youtu.be/AMp2RwZVqPg', 'VIEW NOW', 'ai-video', 10),
  ('AI DUBBING', 'Avengers (English to Hindi)',
   'Earth''s mightiest heroes, now speaking Hindi. Natural lip sync that keeps tone, timing and character. Let yourself be seen and heard globally.',
   null, 'https://youtu.be/tzcutphf9gM', 'VIEW NOW', 'ai-dubbing', 20),
  ('LATEST WEB PROJECT', 'Alpha Executive Business Center',
   'Professionally managed workspace, presented with a fast, modern website built for enquiries and bookings.',
   'https://hsvizmguwuljmpgqszck.supabase.co/storage/v1/object/public/portfolio-images/b177327b-ad5e-47c1-8ec7-a5b96a04168a/1787219084388-alphaexecutive-cover.png', null, 'VIEW NOW', 'web-dev', 30)
) as seed(eyebrow, title, description, image_url, video_url, cta_label, link_target, sort_order)
where not exists (select 1 from public.featured_items);
