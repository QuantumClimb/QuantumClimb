-- Editable product catalogue (Products page + /products/<slug> pages), managed from the admin dashboard.
-- Safe to run more than once.
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  -- Only enabled products are public.
  enabled boolean not null default false,
  featured boolean not null default false,
  name text not null,
  category text not null default '',          -- e.g. "AUDIO TECHNOLOGY"
  badge text not null default '',             -- e.g. "NEW RELEASE"
  kicker text not null default '',            -- small line beside the badge
  headline text not null default '',          -- bold statement under the name
  tagline text not null default '',           -- short description (cards)
  description jsonb not null default '[]'::jsonb,  -- string[] paragraphs (product page)
  features jsonb not null default '[]'::jsonb,     -- {title, text}[]
  tags jsonb not null default '[]'::jsonb,         -- string[] (platform / format chips)
  facts jsonb not null default '[]'::jsonb,        -- {label, value}[]
  image text,
  gallery jsonb not null default '[]'::jsonb,      -- string[]
  status text not null default 'available' check (status in ('available', 'beta', 'coming-soon')),
  -- Existing hand-built page to open instead of the generic /products/<slug> page:
  -- '', 'q-fnb', 'audio-plugins' or 'q-transition'.
  detail_page text not null default '' check (detail_page in ('', 'q-fnb', 'audio-plugins', 'q-transition')),
  demo_url text not null default '' check (demo_url = '' or demo_url ~* '^(https?://|/[^/])'),
  demo_label text not null default '',
  docs_url text not null default '' check (docs_url = '' or docs_url ~* '^(https?://|/[^/])'),
  purchase_type text not null default 'none' check (purchase_type in ('none', 'paypal', 'contact')),
  -- PayPal payment link / hosted button / paypal.me link. https on paypal.com or paypal.me only.
  paypal_url text not null default '' check (paypal_url = '' or paypal_url ~* '^https://([a-z0-9-]+\.)*(paypal\.com|paypal\.me)(/|\?|$)'),
  price_label text not null default '',       -- free text, e.g. "$49 one-time"
  buy_label text not null default '',
  seo_description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;

drop policy if exists "Public can view enabled products" on public.products;
create policy "Public can view enabled products"
  on public.products
  for select
  to anon, authenticated
  using (enabled = true or private.is_admin((select auth.uid())));

drop policy if exists "Admins insert products" on public.products;
create policy "Admins insert products"
  on public.products
  for insert
  to authenticated
  with check (private.is_admin((select auth.uid())));

drop policy if exists "Admins update products" on public.products;
create policy "Admins update products"
  on public.products
  for update
  to authenticated
  using (private.is_admin((select auth.uid())))
  with check (private.is_admin((select auth.uid())));

drop policy if exists "Admins delete products" on public.products;
create policy "Admins delete products"
  on public.products
  for delete
  to authenticated
  using (private.is_admin((select auth.uid())));

-- Seed the three existing products (only when the table is empty).
insert into public.products
  (slug, enabled, featured, name, category, badge, kicker, headline, tagline, features, tags, image, detail_page, demo_url, demo_label, purchase_type, sort_order)
select * from (values
  ('q-fnb', true, true, 'Q F&B', 'Hospitality', 'FEATURED PRODUCT', 'RESTAURANT OPERATIONS & GUEST GROWTH PLATFORM',
   'Manage the floor. Know the guest. Grow the business.',
   'Reservations, guest relationships, offers and business insights brought together in one connected hospitality platform.',
   '[{"title":"MANAGE","text":"Tables & Reservations"},{"title":"KNOW","text":"Guest Relationships"},{"title":"GROW","text":"Offers & Retention"},{"title":"SELL","text":"Direct Digital Orders"}]'::jsonb,
   '[]'::jsonb, '/images/q-fnb/1restaurant_host_station_dashboard.png', 'q-fnb', '/products/q-fnb/demo', 'Request a demo', 'contact', 10),
  ('q-human', true, false, 'Q Human', 'Audio technology', '', 'VOCAL HUMANIZATION ENVIRONMENT',
   'Make the voice feel human.',
   'A Windows VST3 vocal humanization environment designed for AI dubbing, localization, narration and heavily processed vocal production.',
   '[]'::jsonb, '["VST3 AUDIO PLUGIN","WINDOWS 64-BIT"]'::jsonb, '/images/Audio plugins/qhuman_cover4.png', 'audio-plugins', '', '', 'none', 20),
  ('q-transition', true, true, 'Q Transition', 'Audio technology', 'NEW RELEASE', 'INTELLIGENT TRANSITION TECHNOLOGY',
   'The smarter way to keep music moving.',
   'A smart desktop music player with intelligent track analysis and Smart Auto Cruise — built for DJs, events, venues and music lovers who want seamless continuous playback.',
   '[{"title":"DUAL DECK PLAYBACK","text":""},{"title":"WAVEFORM DISPLAY","text":""},{"title":"BPM ANALYSIS","text":""},{"title":"SMART AUTO CRUISE","text":""},{"title":"PLAYLIST & BROWSER","text":""},{"title":"VERSION 0.1","text":""}]'::jsonb,
   '["SMART MUSIC PLAYER","WINDOWS STANDALONE"]'::jsonb, '/images/q-transition/1.png', 'q-transition', '', '', 'none', 30)
) as v(slug, enabled, featured, name, category, badge, kicker, headline, tagline, features, tags, image, detail_page, demo_url, demo_label, purchase_type, sort_order)
where not exists (select 1 from public.products);
