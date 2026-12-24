# Next Steps (handoff for a new chat)

Written 2026-12-24. Read this first, then `project_analysis.md` (status reports at the top) if you need history. Repo: `K:\H DRIVE\Quantum Climb\APPS\Quantum Projects\Qlimb`, branch `main`, pushed to `origin` (QuantumClimb/QuantumClimb). Live: https://www.quantum-climb.com (Vercel auto-deploys from `main`; the apex redirects to `www`).

## The goal
Reposition Quantum Climb from "we build websites, kiosks and apps" to **CMS, database and security**, make the site look more professional with case studies and proof, make Products fully backend-controlled (demo links, PayPal), and make the site **discoverable by AI search and crawlers**.

## Stack in one paragraph
Vite + React 19 + TypeScript + Tailwind 4 SPA, state-based routing in `src/App.tsx` (page keys; clean paths for some pages), Supabase (Postgres + RLS + Storage, `private.is_admin()` for admin writes) read with the anon key from `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env`. Vercel hosts it; `vercel.json` rewrites everything to `index.html` except crawlers (see Discoverability). Admin dashboard at `/?page=admin` (tabs: Featured, AI Video, Project Pages, Case Studies, AI Dubbing, Websites, Products). Checks: `npx tsc --noEmit` and `npx vite build` both pass. No test suite.

## What is built and live
| Area | Where | Notes |
|---|---|---|
| AI film project pages | table `ai_projects`, `src/lib/aiProjects.ts`, `src/pages/AIProjectPage.tsx`, admin tab "Project Pages", URL `/projects/<slug>` | Maharaja City, Mr. President, Falling Through the Maze, The Contender live; The Draper Files enabled but has no video. A PROJECT DETAILS button shows on the AI Video page when the film's YouTube ID matches. |
| Products backend | table `products`, `src/lib/products.ts`, `src/pages/ProductsPage.tsx`, `src/pages/ProductPage.tsx`, `src/components/ProductActions.tsx`, admin tab "Products" (`src/sections/AdminProductCatalogue.tsx`), URL `/products/<slug>` | Per product: enabled, featured, status, demo link, docs link, buy button (none / PayPal payment link / contact), price text. PayPal links must be https on paypal.com or paypal.me (enforced in UI, `App.tsx` and a DB check). Q F&B / Q Human / Q Transition keep their hand-built pages via `detail_page`. |
| Case studies backend | table `case_studies`, `src/lib/caseStudies.ts`, `src/pages/CaseStudyPage.tsx`, admin tab "Case Studies" (`src/sections/AdminCaseStudies.tsx`), URL `/work/<slug>` | **Empty.** A web project whose `external_url` matches a case study's `live_url` gets a "Read the case study" button; the Web Dev page shows a case-study grid and quote strip once any exist. |
| Messaging pivot | `src/pages/WebDevPage.tsx`, `ServicesPage.tsx`, `AppShell.tsx` nav, `HomePage.tsx`, `ContactPage.tsx`, `WhatsAppWidget.tsx`, `App.tsx` SEO | Now "CMS, Data & Security" ("Your content. Your data. Secured."). URL `/services/web-dev` unchanged. Invented fallback projects and placeholder project details removed. |
| Discoverability | `api/_lib.ts`, `api/render.ts`, `api/sitemap.ts`, `api/llms.ts`, `api/catalogue.ts`, `public/robots.txt`, `vercel.json` | Vercel edge functions. Known search / AI / social crawlers (matched by user agent in `vercel.json`) get generated HTML with JSON-LD built live from Supabase; everyone else gets the SPA. `/sitemap.xml`, `/llms.txt`, `/catalogue.json` are dynamic. `robots.txt` welcomes 18 named AI crawlers. Verified live. |
| Source writeups | `docs/project-writeups/` | Raw film documents (kept out of `public/` on purpose). Pending writeups can be added here. |

## Do these first (owner actions, no code)
1. **Run `supabase/migrations/20261224120000_ai_project_bad_mary.sql`** in the Supabase SQL editor. Bad Mary is NOT in the database yet (safe to re-run; it skips existing slugs). Then check `/projects/bad-mary` and the PROJECT DETAILS button on the AI Video page.
2. **The Draper Files** (`/projects/the-draper-files`) is enabled with no video. Add the YouTube link (admin, Project Pages) or untick Enabled. Also decide whether the *Mad Men* and brand references (Right Guard, Jaguar, Heinz, Samsonite, Kodak) are acceptable for a public page.
3. **Submit `https://www.quantum-climb.com/sitemap.xml`** in Google Search Console and Bing Webmaster Tools (Bing feeds several AI assistants).
4. **Check Vercel env vars** `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` exist for Production (the API functions read them; the sitemap already shows live DB rows, so they appear to be set).
5. **Browser-check** (never done; the Chrome extension was not connected): `/products`, a standard `/products/<slug>`, `/services/web-dev`, `/projects/<slug>` pages, and the admin Products and Case Studies tabs, on desktop and mobile. The Q F&B product card now uses a screenshot instead of the old fake dashboard mock-up; confirm it looks right.

## Content the owner must supply (do not invent any of it)
- **First case study.** Suggested subject: our own Supabase CMS / admin platform (what it does, stack, roles + row-level security, any publishable numbers). Give the facts; Claude drafts the text. Results, client names and quotes must be real and approved.
- **Products:** demo URLs, PayPal payment links (PayPal -> Pay Links and Buttons), and prices for Q Human and Q Transition; Q F&B currently uses the demo-request form with a "contact" buy button.
- **Film details** still empty: year / completion date, format, country, language, gallery images, step images, credits (Maharaja City, Bad Mary, Mr. President, Falling Through the Maze, The Contender). Fill in via admin > Project Pages. Falling Through the Maze also lacks a runtime; the Contender names "Magi" (Draper says "Magi 2"); Bad Mary says "Minimax Seedance" (Maharaja City says "Seedance 2.5").
- More film writeups: the owner will supply them in bulk; the workflow is to put the file in `docs/project-writeups/`, write one idempotent SQL file in `supabase/migrations/` (`insert ... on conflict (slug) do nothing`, enabled only if a YouTube link exists), and let the owner run it in the SQL editor. Claude cannot write to the database with the anon key.
- **About / "How we work"** text, client logos, testimonials, team (no About page exists yet).
- **New Web Dev page imagery.** The page still uses old artwork ("Build a Website CTA", "not just a website"); needs new or commissioned images.

## Candidate engineering work
- Add an About page and "How we work" section (once content exists); feed it into the crawler pages (`api/render.ts`) and `llms.txt`.
- Add a `/work` index page once there are three or four case studies.
- Hide or demote "Mobile App Development" on the Contact form (kept for now; ids `web` and `mobile` are stored in inquiries, so keep the ids).
- Grep for any remaining old wording ("website", "app") on the Services, Home and Contact pages and in `healthcare` / `social-media` sections.
- Tech debt: `AdminSections.tsx` (~1,400 lines), `App.tsx` (~1,200) and `ContactPage.tsx` (~1,750) are large. The refresh / save / delete pattern in `App.tsx` (with prop drilling through `AppShell`) now exists for `ai_projects`, `products` and `case_studies`; extract one generic hook. Move the shared admin helpers (`inputClass`, `PairList`, `slugify`, `moveItem`) out of `AdminProjects.tsx`.
- Optional: per-page Open Graph for the SPA (already handled for crawlers by `api/render.ts`); an MCP server on top of `/catalogue.json` if partners want agent access.
- Unlisted film pages are now in the sitemap and `llms.txt`; exclude any that should stay private (filter in `api/sitemap.ts`, `api/llms.ts`, `api/catalogue.ts`).

## Gotchas
- **SQL migrations are applied by the owner** in the Supabase SQL editor; the files in `supabase/migrations/` are the record. A new table needs RLS the same way `ai_projects` has it (`private.is_admin(...)` for writes; public select on enabled rows).
- Adding a new public route needs three places: `getCurrentPage()` and `navigateToPage()` in `src/App.tsx`, the page switch in `src/components/AppShell.tsx`, and (for crawlers) `api/render.ts`, `api/sitemap.ts`, `api/llms.ts`.
- `vercel.json` rewrite order matters: sitemap / llms / catalogue first, then the crawler user-agent rule, then the SPA catch-all. Static files (e.g. `robots.txt`) win over rewrites.
- Edge functions only run on Vercel; locally test the handlers with `node --env-file=.env --import tsx <script>` calling the default export with a `Request`.
- The Windows shell is Git Bash; `.env` has lines that are not shell-safe, so load it with `grep -E '^VITE_SUPABASE' .env`, not `source .env`.
- Do not commit secrets. Git warns about LF/CRLF line endings; that is harmless.
- Pushing to `main` deploys to production. Ask before pushing.

## Suggested first message in the new chat
> Read `NEXT_STEPS.md` and the top status report in `project_analysis.md`. I've done owner actions 1 to 3. Next I want to: [pick: write the first case study / add the About page / more film writeups / product demo + PayPal links / the engineering clean-up].
