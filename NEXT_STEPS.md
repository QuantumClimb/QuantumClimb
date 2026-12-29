# Next Steps (handoff for a new chat)

Updated 2026-12-27. **This file is enough to start a new session**: no earlier chat or other report needs loading. (`project_analysis.md` holds older history, only if wanted.)

Repo: `K:\H DRIVE\Quantum Climb\APPS\Quantum Projects\Qlimb`, branch `main`, remote `origin` (QuantumClimb/QuantumClimb). Live: https://www.quantum-climb.com (Vercel auto-deploys from `main`; the apex redirects to `www`). Last code commit: `f717fed`, pushed and live.

## Positioning
Three services only, in this order: **AI Video**, **AI Dubbing & Localization**, **Security, CMS & App Development**. We no longer sell website building (saturated). The pitch: *"You built your site. But is it safe? Is it compliant?"* plus adding the database, sign-in providers and a CMS that most people can't set up themselves. Healthcare, Social Media and Audio Software were deleted. The owner wants the site **compact, with minimal scrolling and nothing redundant**.

Compliance wording is "review" and "readiness", never a guarantee or certification. Never invent case studies, clients, results or quotes.

## Stack
Vite + React 19 + TypeScript + Tailwind 4 SPA, state-based routing in `src/App.tsx`, Supabase (Postgres + RLS + Storage, `private.is_admin()` for admin writes) read with the anon key from `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env`. Edge functions in `api/`. Admin at `/?page=admin`. Checks: `npx tsc --noEmit` and `npx vite build` (a chunk-size warning is expected). No test suite. For `api/`: `npx tsc --noEmit --skipLibCheck --target es2022 --module esnext --moduleResolution bundler --types node api/*.ts`.

## Where things are
| Area | Where | Notes |
|---|---|---|
| Home page | `src/pages/HomePage.tsx`, `src/components/FeaturedCarousel.tsx`, `src/lib/featured.ts` | Carousel (from `featured_items`), three service cards, one call to action, footer. |
| Service pages | `AIVideoPage`, `AIDubbingPage`, `WebDevPage` + `src/components/ServiceHero.tsx` | Compact header: intro video left, title, text and button right; stacked on mobile. |
| Film project pages | `src/pages/AIProjectPage.tsx` | No separate hero: film left, title right. |
| Services list | `src/lib/services.ts` | Order, titles, descriptions. |
| Our Work | `src/pages/ProductsPage.tsx`, `src/sections/WebsiteShowcase.tsx`, URL `/products` | Websites, then apps (Q F&B, Q Transition, Q Human). **Hidden.** |
| Visibility switches | table `site_visibility`, `src/lib/visibility.ts`, admin "Visibility" | Only `work` is off. Defaults are duplicated in `api/_lib.ts`. |
| Other data | `ai_projects`, `products`, `case_studies` (empty), `featured_items`, portfolio tables | Each has an admin tab. |
| Discoverability | `api/`, `public/robots.txt`, `vercel.json` | Crawler HTML, `/sitemap.xml`, `/llms.txt`, `/catalogue.json`, honouring visibility. |

## What the owner can edit in admin
Table `site_content` (one row per section, jsonb; `src/lib/siteContent.ts` holds defaults and merge). Built-in text shows until a section is saved.

| Admin tab | What | Row |
|---|---|---|
| Featured (Home) | Slide order, logline, wide image | table `featured_items` |
| Featured (Home) | **Mobile banner** per slide, 1080 × 1920, phones only (`src/sections/AdminMobileBanner.tsx`) | `home.mobileBanners` |
| Text & Images | Home services cards, call to action, footer | `home.services`, `home.cta`, `footer` |
| Text & Images | Service page headers (title, accent, text) | `page.heroes` |
| Text & Images | Intro videos (YouTube link per service) | `page.videos` |
| Text & Images | 16 page pictures (`src/lib/pageImages.ts`) | `page.images` |

Both migrations (`site_visibility`, `site_content`) are applied. New `site_content` rows need no SQL.

State on 2026-12-27: only `page.videos` is saved, with the AI Video link. No mobile banners yet, and the pictures are still the built-in files.

**Page headers:** only the home page has a large banner. Every other page uses `src/components/MediaHero.tsx` (picture or video left, title right); use it for new pages.

## Waiting on the owner
- **Run `supabase/migrations/20261229130000_case_study_screenshots.sql`** once the screenshots are deployed. It fills empty galleries from `public/images/work/<slug>/` (files named `mobile.webp` show in the phone column).
- Four of those pages are drafts (poshlane, Namaste Curry House, QuantumVenture, Quantum Health). The owner has the reasons; keep them out of this public repo until fixed.
- Upload the **home page mobile banners** and check the home page on a phone. Title and button sit over the lower part, so keep faces and lettering in the top half.
- Paste the AI Dubbing and Security intro video links.
- Click "Move pictures to Supabase" in "Text & Images".
- Browser-check the live site, desktop and mobile, and play the videos.
- **First case study** (suggested: our own Supabase CMS). Facts only from the owner.
- Product demo URLs, PayPal links and prices, before turning Our Work on.
- Film details still empty (year, format, country, language, gallery, step images, credits). More writeups go in `docs/project-writeups/`, then one idempotent SQL file in `supabase/migrations/`.
- About / "How we work" text, client logos, testimonials.
- New imagery for the Security & CMS page, which still uses website-building artwork.

## Next work
Goal: make the site more attractive and improve the flow (home → service → contact form). Agree a plan before large changes.

Offered, not yet agreed:
1. Reduce the large gaps between sections on service pages.
2. AI Video page has two card sets sharing the same pictures (project types and industries): keep one.

Open question: do the home page or Our Work need an intro video?

Later: About page; a `/work` index once there are three or four case studies; split the large `AdminSections.tsx`, `App.tsx` and `ContactPage.tsx`; unused `public/images/agency`, `healthcare` and `social` can be deleted.

## Gotchas
- **Ask before pushing**: `main` deploys to production.
- **SQL migrations are run by the owner** in the Supabase SQL editor; files in `supabase/migrations/` are the record.
- The Chrome extension has never connected; headless Chrome screenshots work for visual checks.
- A new public route needs `getCurrentPage()` and `navigateToPage()` in `src/App.tsx`, the switch in `src/components/AppShell.tsx`, a key in `src/lib/visibility.ts` if hideable, and `api/render.ts`, `api/sitemap.ts`, `api/llms.ts`.
- `vercel.json` rewrite order matters: sitemap / llms / catalogue, then the crawler user-agent rule, then the SPA catch-all.
- Edge functions only run on Vercel; test handlers locally with `node --env-file=.env --import tsx <script>` calling the default export with a `Request`.
- `.env` is not shell-safe; `grep` the lines you need instead of `source .env`.
- Do not commit secrets. Git LF/CRLF warnings are harmless.

## Suggested first message in the new chat
> Read `NEXT_STEPS.md`, then let's continue.
