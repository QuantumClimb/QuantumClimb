# Next Steps (handoff for a new chat)

Updated 2026-12-30. **This file is enough to start a new session**: no earlier chat or other report needs loading. (`project_analysis.md` holds older history, only if wanted.)

Repo: `K:\H DRIVE\Quantum Climb\APPS\Quantum Projects\Qlimb`, branch `main`, remote `origin` (QuantumClimb/QuantumClimb). Live: https://www.quantum-climb.com (Vercel auto-deploys from `main`; the apex redirects to `www`). Last code commit: `b611178`, pushed and live.

## Next work: the copy
Flesh out the text for every section and project. The owner will bring a document with the messaging and project info, produced with ChatGPT from the brief in `docs/copy-brief.md`.

1. Check the document against the rules below. Ask about anything marked MISSING or that looks unproven (dates, results, awards, credits, client names).
2. Projects and case studies: write one idempotent SQL file in `supabase/migrations/` for the owner to run. Update existing rows carefully so admin edits are not lost.
3. Home, service headers, call to action and About: paste into admin, or include `site_content` rows in the SQL.
4. Then update the text that is **only in code** (see below).

Text not editable in admin:
- Page titles and descriptions: `index.html`, `src/App.tsx` (also sets each page's canonical address) and `api/render.ts` / `api/_lib.ts`. Keep them in step.
- `api/_lib.ts`: organisation description and service text shown to search and AI crawlers. Keep it in step with the pages.
- `src/pages/WebDevPage.tsx` (`WHAT_WE_DO`), `src/pages/ContactPage.tsx`, section headings on the service pages.
- `src/pages/AIVideoPage.tsx`, `AIDubbingPage.tsx`: fallback video lists, shown only if the database cannot be read.

## Positioning and rules
Three services only, in this order: **AI Video**, **AI Dubbing & Localization**, **Security, CMS & App Development**. We no longer sell website building. The pitch: *"You built your site. But is it safe? Is it compliant?"* plus database, sign-in providers and a CMS.

The owner wants the site **compact, easy to navigate, with little scrolling and no jargon**: "our portfolio creates certainty". Do not add explanatory sections.

Compliance wording is "review" and "readiness", never a guarantee or certification. Never invent case studies, clients, results, figures, awards or quotes.

## Stack
Vite + React 19 + TypeScript + Tailwind 4 SPA, state-based routing in `src/App.tsx`, Supabase (Postgres + RLS + Storage, `private.is_admin()` for admin writes) read with the anon key from `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env`. Edge functions in `api/`. Admin at `/?page=admin`. Checks: `npx tsc --noEmit` and `npx vite build` (a chunk-size warning is expected). For `api/`: `npx tsc --noEmit --skipLibCheck --target es2022 --module esnext --moduleResolution bundler --types node api/*.ts`. No test suite.

## The site now
| Page | Contents | Code |
|---|---|---|
| Home (menu: "Agency") | Featured carousel (video beside details, like other page headers), three service rows (intro video beside the text) | `HomePage.tsx`, `FeaturedCarousel.tsx`, `lib/featured.ts` |
| AI Video | Header, Projects cards (ongoing first), More work | `AIVideoPage.tsx` |
| AI Dubbing | Header, Demos, fair use notice | `AIDubbingPage.tsx` |
| Security, CMS & Apps | Header, six case studies with "See all", What we do | `WebDevPage.tsx` |
| Project `/projects/<slug>` | Main video, about, more videos, apps, process, facts, credits | `AIProjectPage.tsx`, `components/VideoGrid.tsx` |
| Case study `/work/<slug>` | 12 live, 4 drafts | `CaseStudyPage.tsx` |
| About `/about` | Intro, awards, experience, crew (empty sections are hidden) | `AboutPage.tsx` |
| Contact | One form: service, name, email, phone, message | `ContactPage.tsx` |

- Every page except contact, legal and the hidden product pages ends with one call to action (`components/SiteCTA.tsx`), then the footer. Do not give pages their own closing sections.
- Page headers use `components/MediaHero.tsx`; the home page carousel shares their layout.
- Theme: dark 6 pm to 6 am in the visitor's local time, light otherwise; the sun/moon switch holds until the next change. `lib/theme.tsx` and the inline script in `index.html` must stay in step. Colours in `src/theme.css`: light mode remaps Tailwind's black/white, and `data-theme="dark"` keeps a section dark.
- The Services page is gone: `/services` redirects to the cards on Home.
- **Our Work** (`/products`, websites and Q apps) is hidden by the `work` switch (admin "Visibility"; defaults duplicated in `api/_lib.ts`).

## Projects
In table `ai_projects` (admin "Project Pages"), each with status, main video, videos and episodes, and apps.

| Ongoing | Completed |
|---|---|
| VGP PlayyPals (`playypals`: 16 shorts and the colouring kiosk), Maharaja City, Bad Mary, Wakepoint | Mr. President, The Contender, The Draper Files |

- The colouring kiosk's code is in `E:\Projects\PLAYY`. Do not link its live address from the site: it collects visitor details.
- Wakepoint's "About" text is still only about "Falling Through the Maze".

## Editable in admin
| Tab | What | Stored in |
|---|---|---|
| Featured (Home) | Slide order, logline, slide image (the video's poster) | `featured_items` |
| Text & Images | **About us page** (intro, experience, awards with laurels, crew) | `about` |
| Text & Images | Home service cards, closing call to action, footer, service headers, intro videos, three header pictures | `home.services`, `home.cta`, `footer`, `page.heroes`, `page.videos`, `page.images` |
| Project Pages, case studies, products | Their own content | `ai_projects`, `case_studies`, `products` |

`site_content` rows need no SQL. On 2026-12-30 only `page.videos` was saved, so everything else is built-in text.

## Waiting on the owner
- **Awards:** upload laurels and certificates in admin, Project Pages (the awards SQL has been run). Years of the Caravan and Kodaikanal festivals are not yet known.
- **The messaging and project document** (see above).
- **Contact form email.** Messages are only saved to the `project_inquiries` table in Supabase: nothing is emailed and admin has no screen for them. They should reach `qc@quantum-climb.com`. Need to know who hosts that mailbox (or use a service such as Resend); the password or API key goes in Vercel, not in chat.
- About page: awards and laurels (white or gold transparent PNG), experience, crew and photos.
- Check in admin that saving works for a project and for About us: neither was tested signed in.
- Rename the "Agency" menu item to "Home"? (suggested, not decided)
- Four case study pages are drafts. The owner has the reasons; keep them out of this public repo until fixed.
- Case study "challenge" paragraphs were written from the sites themselves, not from client input.
- Is SSB with ISV (`ssbwithisv.in`) our work? It is not in the website list.
- "Move pictures to Supabase" in "Text & Images".
- Product demo URLs, PayPal links and prices, before turning Our Work on.

## SEO and Google AI search
- Googlebot is not in the `vercel.json` crawler list: it gets the app and renders it. If Search Console shows pages not indexed, move to pre-rendering rather than adding it to the list.
- Owner: verify the site in Google Search Console, submit `/sitemap.xml`, check the site is included in Search generative AI features; consider a Google Business Profile.
- The home page has no heading saying what the company does (its main heading is the first film title).

## Later
Styling and fonts pass; a `/work` index; split the large `AdminSections.tsx` and `App.tsx`; delete unused pictures in `public/images/` (agency, healthcare, social, and those from removed sections) and unused components in `src/sections/`; the privacy policy has not been re-read since the contact form was shortened.

## Gotchas
- **Ask before pushing**: `main` deploys to production.
- **SQL migrations are run by the owner** in the Supabase SQL editor. Before pushing code that needs one, confirm with a read query that it ran: once it had not.
- Visual checks: Playwright from `E:\Projects\PLAYY\node_modules\@playwright\test` with `channel: "chrome"` works against `npx vite`. Intercept writes so tests add no rows to the live database.
- A new public route needs `getCurrentPage()`, `CLEAN_PATHS` and the title in `src/App.tsx`, the switch in `components/AppShell.tsx`, a key in `lib/visibility.ts` if hideable, and `api/_lib.ts`, `api/render.ts`, `api/sitemap.ts`, `api/llms.ts`.
- `vercel.json` rewrite order matters: sitemap / llms / catalogue, then the crawler user-agent rule, then the SPA catch-all.
- Edge functions only run on Vercel; test handlers locally with `node --env-file=.env --import tsx <script>`.
- `.env` is not shell-safe; `grep` the lines you need instead of `source .env`.
- This repo is **public**: never write details of a security problem in any site into it.
- Do not commit secrets. Git LF/CRLF warnings are harmless.

## Suggested first message in the new chat
> Read `NEXT_STEPS.md`. Here is the messaging and project document.
