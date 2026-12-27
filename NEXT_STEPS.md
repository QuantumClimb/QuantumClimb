# Next Steps (handoff for a new chat)

Written 2026-12-26. Read this first. The top status report in `project_analysis.md` summarises the 2026-12-26 session. Repo: `K:\H DRIVE\Quantum Climb\APPS\Quantum Projects\Qlimb`, branch `main`, remote `origin` (QuantumClimb/QuantumClimb). Live: https://www.quantum-climb.com (Vercel auto-deploys from `main`; the apex redirects to `www`).

## Positioning (decided 2026-12-26)
Three services only, in this order: **AI Video**, **AI Dubbing & Localization**, **Security, CMS & App Development**. We no longer sell website building, which is a saturated field. The pitch: *"You built your site. But is it safe? Is it compliant?"* plus adding the database, sign-in providers and a CMS that most people can't set up themselves. Healthcare, Social Media and Audio Software were deleted. The owner wants the site minimal.

Compliance wording is "review" and "readiness", never a guarantee or certification.

## Stack in one paragraph
Vite + React 19 + TypeScript + Tailwind 4 SPA, state-based routing in `src/App.tsx` (page keys; clean paths for some pages), Supabase (Postgres + RLS + Storage, `private.is_admin()` for admin writes) read with the anon key from `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env`. Vercel hosts it; `vercel.json` redirects removed pages, then rewrites everything to `index.html` except crawlers. Admin dashboard at `/?page=admin`. Checks: `npx tsc --noEmit` and `npx vite build`. No test suite.

## Current state
| Area | Where | Notes |
|---|---|---|
| Home page | `src/pages/HomePage.tsx` | Featured carousel (from `featured_items`), three service cards, one call to action, footer. |
| Services list | `src/lib/services.ts` | Titles and descriptions shared by the home and Services pages. |
| Security & CMS page | `src/pages/WebDevPage.tsx`, URL `/services/web-dev` | Also shows case studies once any exist. |
| Our Work | `src/pages/ProductsPage.tsx` + `src/sections/WebsiteShowcase.tsx`, URL `/products` | Websites first, then apps (Q F&B, Q Transition, Q Human). **Hidden.** |
| Visibility switches | table `site_visibility`, `src/lib/visibility.ts`, admin tab "Visibility" | Keys `work`, `web-dev`, `ai-video`, `ai-dubbing`. SQL applied 2026-12-26; only `work` is off. Defaults are duplicated in `api/_lib.ts`. |
| Other backends | `ai_projects`, `products`, `case_studies` (empty), `featured_items`, portfolio tables | Each has an admin tab. |
| Discoverability | `api/`, `public/robots.txt`, `vercel.json` | Crawler HTML, `/sitemap.xml`, `/llms.txt`, `/catalogue.json`, all honouring the visibility switches. |

The 2026-12-26 changes passed the type check and build, but Claude has **not** seen them in a browser (the Chrome extension was not connected).

## Next session: attractiveness, flow and intro videos
The owner is still thinking this through. Start by discussing and agreeing a plan; don't build first.

1. **Attractiveness:** review the whole site visually, desktop and mobile. Connect the Chrome extension first, since none of the recent work has been seen in a browser.
2. **Flow:** how a visitor moves from the home page to a service to the contact form. Keep the site minimal.
3. **Intro videos: slots built.** YouTube link per service page, saved in admin tab "Text & Images" (`site_content` row `page.videos`, `src/components/ServiceHero.tsx`). The big hero banners are replaced by a compact header: video left, title and text right (stacked on mobile), all editable. The owner wants the site compact with less scrolling. The owner uploads to YouTube and pastes the links; a web-sized AI Video intro is at `K:\H DRIVE\Quantum Climb\2027\AI VIDEO\Quantum_Intro_web.mp4`.

Still open: whether the home page or Our Work also need a video.

## Front page CMS
**Stage 1, built:** admin tab "Front Page" edits the services heading and three cards (title, text, optional image), the call to action and the footer tagline and offices. Table `site_content` (one row per section, jsonb), `src/lib/siteContent.ts` (defaults + merge), `src/sections/AdminFrontPage.tsx`. Images upload to Supabase Storage; the row holds the URL. The owner must run `supabase/migrations/20261226130000_site_content.sql`. The carousel stays in the "Featured" tab. Card text also feeds the Services page and crawler lists.

**Stage 2, AI Video and Security pages built:** 15 picture slots in `src/lib/pageImages.ts`, edited in the admin "Text & Images" tab, stored under the `page.images` row. The owner clicks "Move pictures to Supabase" (converts to WebP). The built-in files stay as fallbacks; delete them only after changing the defaults.

**Still local:** Services page, Q F&B, Q Transition, Our Work hero, logo. `agency/`, `healthcare/` and `social/` in `public/images` are unused and can be deleted.

## Waiting on the owner
- Click "Move pictures to Supabase" in admin, tab "Text & Images" (not done as of 2026-12-26).
- Browser-check the live site after the 2026-12-26 push: home, Security & CMS, contact form, admin "Visibility" tab, desktop and mobile.
- **First case study** (suggested: our own Supabase CMS). Facts only from the owner; results, client names and quotes must be real and approved.
- Product demo URLs, PayPal links and prices, before turning Our Work on.
- Film details still empty (year, format, country, language, gallery, step images, credits). More film writeups go in `docs/project-writeups/`, then one idempotent SQL file in `supabase/migrations/`.
- About / "How we work" text, client logos, testimonials.
- New imagery for the Security & CMS page, which still uses the old website-building artwork.

## Candidate engineering work
- About page and "How we work" section once content exists.
- A `/work` index page once there are three or four case studies.
- Tech debt: `AdminSections.tsx`, `App.tsx` and `ContactPage.tsx` are large; the refresh / save / delete pattern in `App.tsx` could become one hook.

## Gotchas
- **SQL migrations are applied by the owner** in the Supabase SQL editor; the files in `supabase/migrations/` are the record. Claude cannot write to the database with the anon key.
- Adding a public route needs: `getCurrentPage()` and `navigateToPage()` in `src/App.tsx`, the page switch in `src/components/AppShell.tsx`, a visibility key in `src/lib/visibility.ts` if it can be hidden, and `api/render.ts`, `api/sitemap.ts`, `api/llms.ts`.
- `vercel.json` rewrite order matters: sitemap / llms / catalogue first, then the crawler user-agent rule, then the SPA catch-all.
- Edge functions only run on Vercel; locally test the handlers with `node --env-file=.env --import tsx <script>` calling the default export with a `Request`.
- `.env` has lines that are not shell-safe; load it with `grep -E '^VITE_SUPABASE' .env`, not `source .env`.
- Do not commit secrets. Git LF/CRLF warnings are harmless.
- Pushing to `main` deploys to production. Ask before pushing.

## Suggested first message in the new chat
> Read `NEXT_STEPS.md`. Let's plan the look, flow and intro videos.
