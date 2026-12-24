-- BAD MARY project page (/projects/bad-mary). Content from "Bad Mary Project Details.txt".
-- Safe to run more than once: does nothing if the slug already exists, so later admin edits are never overwritten.
-- Still to fill in from the admin (Project Pages tab): year/completion date, format, country, language, gallery images, credits.
insert into public.ai_projects
  (slug, enabled, title, tagline, meta, video_url, logline, synopsis, process, tools, facts, credits, gallery, seo_description, sort_order)
values (
  'bad-mary',
  true,
  'Bad Mary',
  'An original animated comedy set in a bizarre, supernatural underworld.',
  $j$["Animated Comedy","Dark Comedy / Musical","Approx. 7 min"]$j$::jsonb,
  'https://youtu.be/P1q4WzhCHuI',
  'The Misadventures of Bad Mary and Mr Fix: an irreverent animated comedy with original songs, built end to end with an AI-assisted filmmaking pipeline.',
  $j$[
    "BAD MARY is an original animated comedy series conceived and developed as a seven-minute production, drawing inspiration from the irreverent humour, exaggerated characters and unconventional storytelling of 1990s Cartoon Network programming. Set in a bizarre, supernatural underworld, it combines dark comedy, eccentric characters, musical performances and imaginative environments, with a visual identity built on exaggerated expressions, distinctive silhouettes and colourful worlds.",
    "The project was developed as an end-to-end AI-assisted animation production. Rather than using AI to generate isolated images or short clips, we established a complete pipeline covering conceptual development, character creation, screenplay writing, storyboarding, environment design, music production, AI video generation, editing, compositing and final sound design. The objective was a cohesive production with consistent characters, environments, storytelling and audiovisual identity.",
    "BAD MARY demonstrates how a small creative team can develop an original animated property using an integrated AI filmmaking pipeline, moving from initial conceptualisation to a completed animated production, while retaining creative control over the characters, narrative, visual direction, music and final editorial decisions."
  ]$j$::jsonb,
  $j$[
    {"title":"Concept & creative direction","text":"We established the identity of BAD MARY: its universe, tone, characters and narrative structure. A world that feels familiar and strange at once, with comedy for younger audiences and enough wit to entertain older viewers, in a simplified 1990s Cartoon Network style of exaggerated anatomy, expressive faces, bold outlines and distinctive silhouettes."},
    {"title":"Characters","text":"An ensemble built around Mr Fix and Bad Mary, with John Hakeem (a two-headed character performing into two microphones), Barfly, the late Arthur, narrator Kit Kat, and the imps Pimple and Dimple. Proportions, faces, costumes, poses and expressions were designed to survive translation into AI video, and a reusable reference library kept the cast consistent."},
    {"title":"Environments & world-building","text":"Doomstool Demonade Stand, Spirit Voids Bar, Hallowed Caves and the Castle of Gehinnom, each developed with visual references, layouts, props and background assets so the world feels coherent rather than a set of unrelated AI backgrounds."},
    {"title":"Script & storyboard","text":"A three-act comedy of roughly seven minutes, with dialogue written to give each character an individual voice and songs treated as part of the storytelling. The screenplay was broken into scenes and then storyboarded for camera positions, blocking, framing and continuity, with detailed shot prompts and reference sheets to guide generation."},
    {"title":"AI animation","text":"Minimax Seedance was the primary video-generation engine. Each shot was driven by structured instructions covering global style, scene, characters, environment, first frame and blocking, camera, lighting, movement and audio. Results were reviewed against the storyboard and refined iteratively to hold character identity and continuity across shots."},
    {"title":"Music & dialogue","text":"Original songs were generated with Suno, including the theme “Down Here in Hell”, the theatrical Broadway-style number “The Power” (White Willow) and “Part of Me”, then translated into performances with Seedance. Minimax H3 supported dialogue generation, kept as a separate element for control over timing, placement and levels."},
    {"title":"Editing & sound","text":"Assembled in Adobe Premiere Pro: scenes in narrative order, the strongest takes selected, cuts and transitions refined, dialogue synchronised with performance, songs integrated, and dialogue, music, ambience and effects balanced for pacing and comic timing."},
    {"title":"Compositing & finishing","text":"Adobe After Effects was used for visual refinement, compositing, transitions, titles, graphic treatments and finishing work, so the result feels like one unified animated episode rather than independently generated clips."}
  ]$j$::jsonb,
  $j$["Minimax Seedance","Minimax H3","Suno","Adobe Premiere Pro","Adobe After Effects"]$j$::jsonb,
  $j$[
    {"label":"Runtime","value":"Approx. 7 minutes"},
    {"label":"Genre","value":"Animated Comedy, Dark Comedy, Musical"},
    {"label":"Structure","value":"Three-act comedy"},
    {"label":"Style","value":"1990s Cartoon Network-inspired"},
    {"label":"Music","value":"Original songs (Suno)"},
    {"label":"Production","value":"Gen AI: Minimax Seedance / Minimax H3 / Suno"}
  ]$j$::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  'BAD MARY: an original animated dark comedy with original songs, made with an end-to-end AI-assisted filmmaking pipeline by Quantum Climb.',
  20
)
on conflict (slug) do nothing;
