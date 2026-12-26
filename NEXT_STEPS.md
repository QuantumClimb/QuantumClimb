# Next Steps (handoff for a new chat)

Written 2026-12-26. Read this first. `project_analysis.md` has older history; its status report of 2026-12-24 predates the restructure below. Repo: `K:\H DRIVE\Quantum Climb\APPS\Quantum Projects\Qlimb`, branch `main`, remote `origin` (QuantumClimb/QuantumClimb). Live: https://www.quantum-climb.com (Vercel auto-deploys from `main`; the apex redirects to `www`).

## Positioning (decided 2026-12-26)
Three services only: **Security & CMS**, **AI Video**, **AI Dubbing & Localization**. We no longer sell website building, which is a saturated field. The pitch: *"You built your site. But is it safe? Is it compliant?"* plus adding the database, sign-in providers and a CMS that most people can't set up themselves. Healthcare, Social Media and Audio Software were deleted. The owner wants the site minimal.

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

## Next task: CMS for the front page
Goal (owner): change the front page's **text and images** from the admin, with images stored in Supabase instead of in the repo.

Suggested design, not yet agreed:
- Image files go in **Supabase Storage** (bucket `portfolio-images` already exists and the admin already uploads to it); the database stores their URLs. Don't store image bytes in table rows.
- One `site_content` table keyed by section (for example `home.services_heading`, `home.cta`, `services.web-dev`) with the same RLS pattern as `site_visibility`. Built-in defaults in code so the page never renders empty.
- Admin tab "Front Page": edit text, upload or replace images, preview.
- The carousel already has its own admin tab ("Featured"); reuse it rather than duplicating it.
- Feed the same content to the crawler pages (`api/render.ts`) so search engines don't show old text.

Scope to confirm with the owner:
- Front page text today: services heading and cards, call-to-action block, footer text and office addresses. The service cards have no images.
- The front page itself uses almost no local images (logo, plus fallback carousel slides that use remote URLs). The "all images in the database" goal therefore mostly concerns **other pages**: `public/images` is about 80 MB across 72 files (AI Video, Q F&B, Q Transition, Security & CMS, Services, Our Work). Decide whether to do the front page only first, then move page by page.
- Some files in `public/images` are now unused (`agency/`, `healthcare/`, `social/`) and can be deleted.

## Waiting on the owner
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
> Read `NEXT_STEPS.md`. Plan the front page CMS.
