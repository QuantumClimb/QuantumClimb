-- Projects can be ongoing, hold many videos and list the apps built for them. Run once in the Supabase SQL editor,
-- BEFORE the matching code is deployed. Safe to run again.
alter table public.ai_projects add column if not exists status text not null default 'completed' check (status in ('ongoing', 'completed'));
alter table public.ai_projects add column if not exists videos jsonb not null default '[]'::jsonb; -- {url, title}[]
alter table public.ai_projects add column if not exists apps jsonb not null default '[]'::jsonb;   -- {name, text, url, images[]}[]

update public.ai_projects set status = 'ongoing', updated_at = now() where slug in ('maharaja-city', 'bad-mary');

-- "Falling Through the Maze" becomes the first video of the ongoing Wakepoint project.
update public.ai_projects set
  slug = 'wakepoint',
  title = 'Wakepoint',
  status = 'ongoing',
  tagline = 'Original music videos by WAKEPOINT.',
  videos = $j$[{"url": "https://youtu.be/Y2aeBySVTn8", "title": "Falling Through the Maze"}]$j$::jsonb,
  seo_description = 'WAKEPOINT: original music videos made with an AI-assisted filmmaking pipeline by Quantum Climb.',
  updated_at = now()
where slug = 'falling-through-the-maze' and not exists (select 1 from public.ai_projects where slug = 'wakepoint');

-- The Draper Files page has no video link yet; use the one already on the AI Video page.
update public.ai_projects set video_url = 'https://www.youtube.com/watch?v=D9v6lwR5050', updated_at = now()
where slug = 'the-draper-files' and video_url = '';

-- Skipped if it already exists, so later admin edits are never overwritten.
insert into public.ai_projects
  (slug, enabled, status, title, tagline, meta, video_url, hero_image, logline, synopsis, videos, apps, seo_description, sort_order)
values (
  'playypals', true, 'ongoing', 'VGP PlayyPals',
  $t$Short videos for children that answer everyday questions, and a colouring kiosk to go with them.$t$,
  $j$["Shorts", "Kids", "VGP Playy Kingdom"]$j$::jsonb,
  '',
  '/images/work/playypals/colours.webp',
  '',
  '[]'::jsonb,
  $j$[{"url": "https://youtube.com/shorts/vqL_TBHwbko", "title": "Why do we give presents at Christmas?"}, {"url": "https://youtube.com/shorts/_PzAbThhM6c", "title": "Why doesn't it snow here at Christmas?"}, {"url": "https://youtube.com/shorts/-ZiwZ9EzDTg", "title": "Why does Santa have reindeer?"}, {"url": "https://youtube.com/shorts/GhWH0BOixG8", "title": "Why does Santa wear red?"}, {"url": "https://youtube.com/shorts/Juhs8XjNBIY", "title": "Why do snowflakes have six sides?"}, {"url": "https://youtube.com/shorts/vYOyudUCK30", "title": "Why do we decorate a Christmas tree?"}, {"url": "https://youtube.com/shorts/gbNW3wBFSI8", "title": "Why do we celebrate Christmas?"}, {"url": "https://youtube.com/shorts/5Odur7ZWW38", "title": "When should you say sorry?"}, {"url": "https://youtube.com/shorts/l7m6G8eXB1c", "title": "Playy explains it in under a minute!"}, {"url": "https://youtube.com/shorts/5oh0TJYqcrw", "title": "Why should I share?"}, {"url": "https://youtube.com/shorts/-THBJJNKtOs", "title": "Don't talk to strangers!"}, {"url": "https://youtube.com/shorts/FyeiHJYUo84", "title": "How is a rainbow formed?"}, {"url": "https://youtube.com/shorts/SIOIM0TPKUU", "title": "What should I do if I get lost?"}, {"url": "https://youtube.com/shorts/g1Aky6v0WPQ", "title": "What should I do when I upset a friend?"}, {"url": "https://youtube.com/shorts/7SdnvUjHGFY", "title": "Where little smiles turn into big memories"}, {"url": "https://youtube.com/shorts/cErb86U5ELo", "title": "Is it okay to make mistakes?"}]$j$::jsonb,
  $j$[{"name": "PlayyPals Colouring Kiosk", "text": "A touch-screen kiosk for VGP Playy Kingdom where children build their own PlayyPal: face, pose, colours and background. They answer power-up questions, then get a colouring page and a collectible trump card, sent to them by WhatsApp and email. The team manages characters, artwork and wording from its own admin panel.", "url": "", "images": ["/images/work/playypals/colours.webp", "/images/work/playypals/colouring-page.webp", "/images/work/playypals/trump-card.webp"]}]$j$::jsonb,
  $t$VGP PlayyPals: short videos for children and a touch-screen colouring kiosk, made by Quantum Climb.$t$,
  5
)
on conflict (slug) do nothing;
