-- Editable AI film project pages (/projects/<slug>), managed from the admin dashboard.
-- Safe to run more than once.
create table if not exists public.ai_projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  -- Only enabled projects are public and show a PROJECT DETAILS button on the AI Video page.
  enabled boolean not null default false,
  title text not null,
  tagline text not null default '',
  meta jsonb not null default '[]'::jsonb,       -- string[]
  video_url text not null default '',
  hero_image text,
  logline text not null default '',
  synopsis jsonb not null default '[]'::jsonb,   -- string[] (paragraphs)
  process jsonb not null default '[]'::jsonb,    -- {title, text, image?}[]
  tools jsonb not null default '[]'::jsonb,      -- string[]
  gallery jsonb not null default '[]'::jsonb,    -- string[] (image URLs)
  facts jsonb not null default '[]'::jsonb,      -- {label, value}[]
  credits jsonb not null default '[]'::jsonb,    -- {role, name}[]
  seo_description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.ai_projects enable row level security;

drop policy if exists "Public can view enabled ai projects" on public.ai_projects;
create policy "Public can view enabled ai projects"
  on public.ai_projects
  for select
  to anon, authenticated
  using (enabled = true or private.is_admin((select auth.uid())));

drop policy if exists "Admins insert ai projects" on public.ai_projects;
create policy "Admins insert ai projects"
  on public.ai_projects
  for insert
  to authenticated
  with check (private.is_admin((select auth.uid())));

drop policy if exists "Admins update ai projects" on public.ai_projects;
create policy "Admins update ai projects"
  on public.ai_projects
  for update
  to authenticated
  using (private.is_admin((select auth.uid())))
  with check (private.is_admin((select auth.uid())));

drop policy if exists "Admins delete ai projects" on public.ai_projects;
create policy "Admins delete ai projects"
  on public.ai_projects
  for delete
  to authenticated
  using (private.is_admin((select auth.uid())));

-- Seed MAHARAJA CITY (only when the table is empty).
insert into public.ai_projects
  (slug, enabled, title, tagline, meta, video_url, logline, synopsis, process, tools, facts, seo_description, sort_order)
select
  'maharaja-city', true, 'Maharaja City',
  'An original futuristic superhero series set in the city of 2047.',
  '["Animated Short","Sci-Fi / Superhero","6:57","2026"]'::jsonb,
  'https://youtu.be/SsriMnaU4nE',
  'An original animated sci-fi superhero universe where the city itself is a central character.',
  '["MAHARAJA CITY is an original futuristic animated science-fiction and superhero series set in a futuristic city in 2047. The project involved developing an original fictional universe, with the city itself serving as a central character. Development included concept creation, world-building, character design, environment design and a distinctive visual identity inspired by 1990s Cartoon Network animation.","Original characters, including Mahavir, King Peacock, Funkey Pandey and Kaala Jaadugar, were developed alongside futuristic cityscapes, hover vehicles, props and environments. Character reference sheets and visual guides ensured consistency throughout production.","MAHARAJA CITY demonstrates an end-to-end AI-assisted filmmaking pipeline, combining original human-led storytelling and creative direction with generative AI technologies and professional post-production to deliver an original animated property."]'::jsonb,
  '[{"title":"Concept & world-building","text":"An original fictional universe set in 2047, with the city as a central character and a visual identity inspired by 1990s Cartoon Network animation."},{"title":"Characters & environments","text":"Original characters (Mahavir, King Peacock, Funkey Pandey, Kaala Jaadugar), futuristic cityscapes, hover vehicles and props. Character reference sheets and visual guides kept everything consistent across shots."},{"title":"Story & shot planning","text":"Original storytelling, screenplay and dialogue, followed by storyboards and detailed cinematic shot breakdowns."},{"title":"Generation","text":"AI image-generation tools supported visual development. Minimax H3 and Seedance generated the animated sequences."},{"title":"Dialogue","text":"Minimax H3 supported dialogue generation, and ElevenLabs was used for the dialogue voices."},{"title":"Post-production","text":"Assembled and refined in Adobe Premiere Pro and After Effects. Human-led editing, compositing, transitions, sound design, synchronisation and final finishing."}]'::jsonb,
  '["Minimax H3","Seedance","ElevenLabs","AI image generation","Adobe Premiere Pro","Adobe After Effects"]'::jsonb,
  '[{"label":"Runtime","value":"6 min 57 sec"},{"label":"Completed","value":"26 Nov 2026"},{"label":"Genre","value":"Action / Adventure, Superhero"},{"label":"Country","value":"India"},{"label":"Language","value":"English"},{"label":"Format","value":"16:9, Colour"},{"label":"Production","value":"Gen AI: Minimax H3 / Seedance 2.5"}]'::jsonb,
  'MAHARAJA CITY: an original animated sci-fi superhero short set in 2047, made with an end-to-end AI-assisted pipeline by Quantum Climb.',
  10
where not exists (select 1 from public.ai_projects);
