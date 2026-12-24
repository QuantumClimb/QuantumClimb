-- AI film project pages: Mr. President, Falling Through the Maze, The Contender, The Draper Files.
-- Content from docs/project-writeups/. Safe to run more than once: each row is skipped if its slug already exists,
-- so later admin edits are never overwritten.
-- Still to fill in from the admin (Project Pages tab): year/completion date, format, country, language, gallery, step images, credits (where empty).
-- THE DRAPER FILES is inserted as a DRAFT (enabled = false): it has no YouTube link yet. Add the link and tick Enabled.

insert into public.ai_projects
  (slug, enabled, title, tagline, meta, video_url, logline, synopsis, process, tools, facts, credits, gallery, seo_description, sort_order)
values (
  $t$mr-president$t$, true, $t$Mr. President$t$, $t$An original sci-fi music video: Cinderblox and his Matchboxes defend Matchbox City on Planet Omega.$t$,
  $j$["Animated Music Video", "Sci-Fi", "3:00"]$j$::jsonb,
  $t$https://youtu.be/wPwH-qePeYY$t$,
  $t$When defeat looms, Cinderblox calls on the Rock Gods (WAKEPOINT) to turn the tide of battle against an army of RoboHogs and a colossal RoboMonkey.$t$,
  $j$["MR. PRESIDENT is an original three-minute animated science-fiction music video developed through an end-to-end AI-assisted filmmaking workflow. Set on Planet Omega, the story follows Cinderblox and his army of Matchboxes as they defend Matchbox City against an invading army of RoboHogs and a colossal RoboMonkey. When the heroes face defeat, Cinderblox invokes the spirits of the Rock Gods (WAKEPOINT), who grant him the power to turn the tide of battle.", "Original character reference sheets were created for Cinderblox, the Matchboxes, the Angels, RoboHogs, RoboMonkey and the five Rock Gods. Location development established the distinctive futuristic architecture of Matchbox City, with its pink and purple structures, circuitry-inspired landscapes and celestial summoning site.", "The project demonstrates an end-to-end AI-assisted filmmaking pipeline, combining original storytelling, creative direction, visual development and professional human-led post-production with generative video technologies."]$j$::jsonb,
  $j$[{"title": "Concept & world-building", "text": "Original concept creation, world-building and narrative development, including the futuristic architecture of Matchbox City: pink and purple structures, circuitry-inspired landscapes and a celestial summoning site."}, {"title": "Characters", "text": "Character reference sheets for Cinderblox, the Matchboxes, the Angels, RoboHogs, RoboMonkey and the five Rock Gods, giving each a consistent look across shots."}, {"title": "Story structure", "text": "Seven acts: the journey from space to Planet Omega, the invasion, the battle, the arrival of the Angels, the emergence of RoboMonkey, the invocation of the Rock Gods and the final victory, followed by a celestial epilogue."}, {"title": "Storyboards", "text": "Detailed six-panel storyboards established shot composition, character continuity and visual direction for generative video production."}, {"title": "Generation", "text": "Minimax Seedance generated the cinematic sequences, combining AI-generated animation, character performances, action, destruction and dramatic environments."}, {"title": "Post-production", "text": "Human-led editorial assembly, sequencing, compositing, transitions, sound design, music synchronisation, visual refinement and final finishing."}]$j$::jsonb,
  $j$["Minimax Seedance"]$j$::jsonb,
  $j$[{"label": "Runtime", "value": "3 minutes"}, {"label": "Genre", "value": "Animated Sci-Fi Music Video"}, {"label": "Setting", "value": "Planet Omega"}, {"label": "Structure", "value": "Seven acts and a celestial epilogue"}, {"label": "Production", "value": "Gen AI: Minimax Seedance"}]$j$::jsonb,
  $j$[]$j$::jsonb,
  '[]'::jsonb,
  $t$MR. PRESIDENT: an original animated sci-fi music video set on Planet Omega, made with an end-to-end AI-assisted filmmaking pipeline by Quantum Climb.$t$,
  30
)
on conflict (slug) do nothing;

insert into public.ai_projects
  (slug, enabled, title, tagline, meta, video_url, logline, synopsis, process, tools, facts, credits, gallery, seo_description, sort_order)
values (
  $t$falling-through-the-maze$t$, true, $t$Falling Through the Maze$t$, $t$An original music video by WAKEPOINT about uncertainty, resilience and shared human experience.$t$,
  $j$["Music Video", "Surreal / Cinematic", "WAKEPOINT"]$j$::jsonb,
  $t$https://youtu.be/Y2aeBySVTn8$t$,
  $t$Sometimes lost, sometimes searching, but never alone: we are all falling through the maze together.$t$,
  $j$["FALLING THROUGH THE MAZE is an original music video by WAKEPOINT, developed through an end-to-end AI-assisted filmmaking workflow. Exploring uncertainty, resilience and shared human experience, the video reflects how we are all navigating an unpredictable world, falling through the maze together.", "The visual language centres on surreal imagery, using an extreme close-up of the human eye as a metaphorical tunnel. A falling figure, an infinite architectural labyrinth and dramatic light and shadow translate the song's themes into a visual narrative.", "The project combines original music and performances by WAKEPOINT with generative video technologies and human-led creative direction and post-production, demonstrating an integrated AI-assisted music video production pipeline."]$j$::jsonb,
  $j$[{"title": "Concept & visual direction", "text": "Original concept creation, narrative development, visual research and cinematic direction. The eye as a tunnel, a falling figure and an infinite labyrinth carry the song's themes."}, {"title": "AI video production", "text": "Minimax Seedance turned visual concepts and shot descriptions into cinematic sequences, guided by structured prompts, reference imagery, shot composition, camera direction, lighting and atmospheric effects. Sequences were refined iteratively for continuity and storytelling coherence."}, {"title": "Editing & sound", "text": "Adobe Premiere Pro for editorial assembly, sequencing, pacing, music synchronisation and sound design."}, {"title": "Compositing & finishing", "text": "Adobe After Effects for compositing, visual effects, transitions and final visual refinement."}]$j$::jsonb,
  $j$["Minimax Seedance", "Adobe Premiere Pro", "Adobe After Effects"]$j$::jsonb,
  $j$[{"label": "Genre", "value": "Surreal Music Video"}, {"label": "Artist", "value": "WAKEPOINT"}, {"label": "Production", "value": "Gen AI: Minimax Seedance"}]$j$::jsonb,
  $j$[{"role": "Music & performance", "name": "WAKEPOINT"}]$j$::jsonb,
  '[]'::jsonb,
  $t$FALLING THROUGH THE MAZE: an original WAKEPOINT music video made with an end-to-end AI-assisted filmmaking pipeline by Quantum Climb.$t$,
  40
)
on conflict (slug) do nothing;

insert into public.ai_projects
  (slug, enabled, title, tagline, meta, video_url, logline, synopsis, process, tools, facts, credits, gallery, seo_description, sort_order)
values (
  $t$the-contender$t$, true, $t$The Contender$t$, $t$An original cinematic boxing music video about the enduring spirit of the underdog.$t$,
  $j$["Music Video", "Boxing / Drama", "3:00"]$j$::jsonb,
  $t$https://youtu.be/hioSfQOlXZ0$t$,
  $t$No matter how many times life knocks us down, the battle begins again and again, and we will always be the Contender.$t$,
  $j$["THE CONTENDER is an original three-minute cinematic boxing music video developed through an AI-assisted filmmaking workflow. The project explores resilience, determination and the enduring spirit of the underdog, built around the premise that the battle begins again and again, but we will always be the Contender.", "Six principal characters were created, including Jack Carter, the underdog protagonist, Viktor Kane, his formidable opponent, the referee and supporting characters. Character reference sheets established consistent appearances, costumes and visual identities. The production also included the design of a realistic championship boxing arena, with promotional signage, fighter banners, ring branding and event graphics featuring the band WAKEPOINT.", "THE CONTENDER demonstrates an end-to-end AI-assisted filmmaking pipeline, combining original human-led storytelling, creative direction, production design, hands-on compositing, editorial craftsmanship and professional finishing with generative video technologies."]$j$::jsonb,
  $j$[{"title": "Concept & design", "text": "Original concept creation, narrative development, character conceptualisation, visual design and environment design, including a realistic championship arena with ring branding and event graphics."}, {"title": "Story structure", "text": "A three-act narrative structured into six 30-second sequences for generative video production."}, {"title": "Generation", "text": "Minimax Seedance and Magi generated the cinematic sequences, combining AI-generated performances, realistic boxing action, dramatic lighting and atmospheric environments."}, {"title": "Editing & compositing", "text": "Generated footage was reviewed, curated and assembled into a coherent narrative, with attention to continuity, performance, pacing and synchronisation with the original music. Individual sequences were composited, transitions refined and visual elements blended for consistency across shots."}, {"title": "Grade & film look", "text": "Extensive colour grading and image treatment: controlled desaturation, tonal balancing, contrast shaping, highlight and shadow refinement, lighting consistency and faded film characteristics, plus film grain, texture, subtle vignetting and distressed treatments for an organic, atmospheric aesthetic rather than an over-polished AI look."}, {"title": "Finishing", "text": "Title and credit design, graphic integration, visual clean-up, transition refinement, shot-to-shot colour matching, sound design, audio balancing, music synchronisation and final editorial refinement."}]$j$::jsonb,
  $j$["Minimax Seedance", "Magi"]$j$::jsonb,
  $j$[{"label": "Runtime", "value": "3 minutes"}, {"label": "Genre", "value": "Cinematic Boxing Music Video"}, {"label": "Structure", "value": "Three acts, six 30-second sequences"}, {"label": "Characters", "value": "Six principal characters"}, {"label": "Production", "value": "Gen AI: Minimax Seedance / Magi"}]$j$::jsonb,
  $j$[]$j$::jsonb,
  '[]'::jsonb,
  $t$THE CONTENDER: an original cinematic boxing music video made with an AI-assisted filmmaking pipeline and hands-on finishing by Quantum Climb.$t$,
  50
)
on conflict (slug) do nothing;

insert into public.ai_projects
  (slug, enabled, title, tagline, meta, video_url, logline, synopsis, process, tools, facts, credits, gallery, seo_description, sort_order)
values (
  $t$the-draper-files$t$, false, $t$The Draper Files$t$, $t$A five-part series of reimagined advertising campaigns inspired by the world of Mad Men.$t$,
  $j$["GenAI Advertising Series", "Five Commercials", "2026"]$j$::jsonb,
  $t$$t$,
  $t$Iconic advertising concepts from the fictional world of Sterling Cooper, brought into a contemporary AI filmmaking workflow.$t$,
  $j$["The Draper Files is a five-part series of recreated and reimagined advertising campaigns inspired by Mad Men, produced by Quantum Climb. It revisits some of the most memorable advertising concepts associated with the series and brings them to life as standalone commercials, combining 1960s advertising aesthetics and storytelling, period-authentic cinematography and production design, original commercial scripts and a consistent retro graphic identity.", "Right Guard (Confidence Aerosol): masculinity, confidence and the emerging aerosol deodorant category, told through warm interiors, vintage grooming imagery and strong product framing. Inspired by Season 1, Episode 2, Ladies Room.", "Jaguar E-Type (Something Beautiful You Can Truly Own): British elegance, desire and craftsmanship in a cinematic countryside journey with an elegantly dressed couple in a closed-coupe E-Type. Inspired by Season 5, Episode 11, The Other Woman.", "Pass the Heinz: minimalism, appetite and the power of an unfinished visual idea, showing food without the ketchup bottle so the viewer completes the thought. Inspired by Season 6, Episode 4, To Have and to Hold.", "Samsonite Silhouette: durability, travel and protection, with the suitcase as the hero object against an airport and vintage aircraft in a mid-century travel advertising style. Inspired by Season 4, Episode 7, The Suitcase.", "Kodak Carousel: nostalgia, memory and family, the emotional centrepiece, revisiting family memories through projected slides in warm amber light, soft focus and film grain. Inspired by Season 1, Episode 13, The Wheel.", "The project is not simply a collection of AI-generated commercials. It explores how generative AI can recreate the language of an established advertising era: its visual grammar, storytelling, product photography, character performances and emotional persuasion. It is ultimately a tribute to the art of advertising, the craft of storytelling and the possibilities of generative filmmaking."]$j$::jsonb,
  $j$[{"title": "Creative development", "text": "Identify the original advertising concept, product proposition, episode reference and creative direction."}, {"title": "Storyboards", "text": "Break each commercial into individual shots, establishing camera angles, compositions and visual continuity."}, {"title": "Image generation", "text": "Develop the characters, environments, products, vehicles, props and period-specific visual elements."}, {"title": "Character continuity", "text": "Refine facial proportions, wardrobe, positioning and character relationships across shots."}, {"title": "AI animation: Magi 2", "text": "Animate the generated scenes: character movement, camera motion, environmental movement and cinematic transitions."}, {"title": "Post-production", "text": "Assemble and edit the commercials, integrate voiceovers, music and sound effects, and apply the final film treatment."}, {"title": "Branding & finishing", "text": "Create the series opening, five individual title plates and the closing credits in a retro Madison Avenue identity: cream, mustard yellow, black and vermilion red, bold condensed type, cut-paper silhouettes and vintage print texture. The opening replaces the falling man with a silhouetted businessman climbing a building towards the summit."}]$j$::jsonb,
  $j$["Magi 2", "Generative image creation"]$j$::jsonb,
  $j$[{"label": "Format", "value": "Five commercials, series opening, five title plates, closing credits"}, {"label": "Video assets", "value": "9"}, {"label": "Year", "value": "2026"}, {"label": "Animation", "value": "Magi 2"}, {"label": "Production", "value": "Quantum Climb"}]$j$::jsonb,
  $j$[{"role": "Director", "name": "Arjun Janakiram"}, {"role": "Director of Generative AI", "name": "Avneet Janakiram"}, {"role": "Animation", "name": "Magi 2"}, {"role": "Production company", "name": "Quantum Climb"}, {"role": "Inspired by the television series", "name": "Mad Men, created by Matthew Weiner"}]$j$::jsonb,
  '[]'::jsonb,
  $t$The Draper Files: a five-part generative AI advertising series reimagining classic campaigns in a 1960s Madison Avenue style, by Quantum Climb.$t$,
  60
)
on conflict (slug) do nothing;
