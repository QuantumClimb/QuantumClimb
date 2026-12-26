# Quantum Climb - Project Analysis & Status

Technical analysis and current status of the **Quantum Climb** website (quantum-climb.com). Last updated: 2026-12-26.

---

## Status Report (2026-12-26)

The site was repositioned and trimmed. Everything below is committed on `main`, pushed and deployed.

### Done
- **Three services, in this order:** AI Video, AI Dubbing & Localization, Security, CMS & App Development. We no longer sell website building; the pitch is "You built your site. But is it safe?". Healthcare, Social Media and Audio Software were deleted and their old URLs redirect to `/services`.
- **Home page** is now the featured carousel, three service cards, one call to action and the footer. The contact form and WhatsApp button list only the three services.
- **Our Work** replaces Products (URL still `/products`): websites first, then apps. **Hidden** until switched on.
- **Admin "Visibility" tab:** show or hide Our Work and each service (table `site_visibility`).
- **Admin "Text & Images" tab:** edit the service cards (with optional pictures), call to action and footer; replace 15 pictures on the AI Video and Security pages (table `site_content`, files in Supabase Storage).

### Verification
- Type check and build pass. Crawler endpoints were tested against the live database, and the live redirects and `llms.txt` were checked.
- **Claude has not seen any of these changes in a browser.**

### Database state (checked 2026-12-26)
- Both new migrations are applied. `site_visibility`: only `work` is off.
- `site_content` is **empty**: no text has been edited and the pictures have **not yet been moved** to Supabase, so the site shows the built-in text and files.

### Next session
Plan in `NEXT_STEPS.md`: make the site more attractive, improve the flow, and add an intro video for each section.

---

## Status Report (2026-12-24)

Migrations for products, case studies and the new film pages are applied in Supabase (owner confirmed). Everything below is committed on `main`.

### Done
- **Film project pages (migrations `20261224120000_ai_project_bad_mary.sql`, `20261224130000_ai_projects_batch2.sql`).** Bad Mary, Mr. President, Falling Through the Maze and The Contender are live at `/projects/<slug>`; **The Draper Files is a draft** (no YouTube link yet; `enabled=false`). Content comes from `docs/project-writeups/` (kept out of `public/` so the raw docs are not served). Missing facts (year, format, country, language, gallery images, step images) are left empty on purpose; the owner will fill them in the admin Project Pages tab.
- **AI / search discoverability.** The site is a client-rendered SPA, so most AI crawlers saw an empty shell and `robots.txt` / `sitemap.xml` / `llms.txt` all returned the home page. Added Vercel edge functions in `api/`: `render.ts` (full HTML + JSON-LD for each public page, served only to known search / AI / social crawlers via a user-agent rewrite in `vercel.json`), `sitemap.ts` (`/sitemap.xml`), `llms.ts` (`/llms.txt`), `catalogue.ts` (`/catalogue.json`, public read-only JSON), plus `_lib.ts` and a static `public/robots.txt` that welcomes 18 named AI crawlers (blocks only `/admin`, `/api/`). Content is read live from Supabase with the anon key (RLS), so admin edits appear within minutes with no rebuild. Verified locally against the live database; the Vercel UA rewrite itself is untested until deployed.

### Verified on the live site (2026-12-24, after deploy of `4d31c0b`)
- `/robots.txt`, `/sitemap.xml`, `/llms.txt` and `/catalogue.json` return the right content. Crawler user agents (GPTBot, WhatsApp...) get generated HTML with correct title, canonical, h1 and Open Graph tags; normal browsers still get the SPA. The Vercel UA rewrite works.
- **Primary domain is `https://www.quantum-climb.com`** (apex 307-redirects to it). Canonicals, sitemap, robots and `index.html` now use `www` (live and verified). Override with `SITE_URL` if the domain ever changes.
- Database state: `ai_projects` = maharaja-city, mr-president, falling-through-the-maze, the-contender (all enabled, with video) and the-draper-files (enabled, **no video**). `products` = q-fnb (demo `/products/q-fnb/demo`), q-human, q-transition (no demo / PayPal links yet). `case_studies` = empty. **`bad-mary` is not in the database.**

### Open items / needs action
See `NEXT_STEPS.md` for the full, prioritised list with exact instructions. In short: run the Bad Mary SQL; fix or disable The Draper Files; submit the sitemap to Google Search Console and Bing; fill in product demo / PayPal / price; write the first case study (needs owner facts); fill the missing film details; new Web Dev imagery; browser-check the new pages; About / "How we work" content.

---

## Status Report (2026-12-23)

Strategy: pivot the site from "we build websites, kiosks and apps" to **CMS, database and security**, add proof (case studies), and make the Products page backend-controlled with demo and PayPal links. Work follows a 4-step plan; steps 1-3 and the code part of step 4 are committed on `main` (not pushed). `npm run lint` and `npm run build` pass. **None of it has been checked in a browser** (Chrome extension not connected) and **neither new migration is applied to Supabase yet.**

### Site inventory (live Supabase, 2026-12-23)
- 16 published web projects (`portfolio_items`, type `website`), 13 AI Video films + 8 AI Dubbing clips (`site_videos`), 1 AI project page (Maharaja City, `ai_projects`), 6 featured home slides.
- 3 products (Q F&B, Q Human, Q Transition) were hardcoded in `ProductsPage.tsx`; the old admin "Products" tab edited `portfolio_items` rows (game/plugin/app) that nothing read (0 rows). 0 case studies.

### Done
- **Step 1, Products backend** (`cce9972`). Table `products` (`supabase/migrations/20261223120000_products.sql`, seeds the 3 products when empty). `src/lib/products.ts` (types, row mapping, `DEFAULT_PRODUCTS` fallback, `isPayPalUrl`, `isSafeLink`), admin tab `src/sections/AdminProductCatalogue.tsx` (replaced the dead Products tab), data-driven `src/pages/ProductsPage.tsx`, standard page `src/pages/ProductPage.tsx` at `/products/<slug>`, buttons in `src/components/ProductActions.tsx`. Each product has: enabled, featured, status (available/beta/coming-soon), demo link + label, docs link, buy button = none / PayPal / contact, price label, and `detail_page` to keep the hand-built Q F&B / Q Human / Q Transition pages. PayPal = **payment link only** (https on paypal.com / paypal.me, enforced in the UI, `App.tsx` and a DB check); no JS SDK, no secrets. Demo/docs links must be https or a site path.
- **Step 2, Case studies backend** (`f045233`). Table `case_studies` (`20261223130000_case_studies.sql`, **no seed**). `src/lib/caseStudies.ts`, admin tab `src/sections/AdminCaseStudies.tsx` ("Case Studies"), public page `src/pages/CaseStudyPage.tsx` at `/work/<slug>`. A web project whose `external_url` matches a case study's `live_url` gets a "Read the case study" button in the Web Dev overlay.
- **Step 3, Messaging pivot** (`43cf006`). Web Dev page rewritten ("Your content. Your data. Secured."; CMS / databases & APIs / security & access / admin platforms / migration / managed). Renamed "CMS, Data & Security" in the Services menu, Services card, WhatsApp widget, Contact form (new options: New CMS / Admin Platform, Database Design, Security Review, Migration to a CMS), home tile and SEO title/description. URL `/services/web-dev` unchanged. Removed the 6 invented fallback projects.
- **Step 4 (code part)** (`be26f89`). Project overlay no longer invents client/year/features/stack (hidden when absent); filter tabs are built from real project tags; Web Dev page shows a "How we solved it" case-study grid and a client-quote strip once case studies are enabled.
- Routing: new page keys `product` (`/products/<slug>`) and `case-study` (`/work/<slug>`) in `App.tsx`; `navigateToPage(page, {slug})` handles both; `/products/q-fnb`, `/products/q-fnb/demo`, `/products/q-transition` keep their own routes and are matched first.

### Open items / needs action
1. **Apply migrations** `20261223120000_products.sql` and `20261223130000_case_studies.sql` (Supabase SQL editor or `supabase db push`). Until then: Products page uses `DEFAULT_PRODUCTS`, case studies are empty, and admin saves for both fail. `20261213120000_ai_projects.sql` is applied (Maharaja City row exists).
2. **Browser check** of `/products`, `/products/<slug>`, `/work/<slug>`, the Web Dev page and the admin Products / Case Studies tabs (desktop + mobile). The Q F&B card now uses a screenshot instead of the old fake dashboard mock-up.
3. **First case study needs real facts from the owner** (suggested subject: our own Supabase CMS/admin platform: what it does, stack, RLS/roles, any publishable numbers). Do not invent clients, results or quotes.
4. **Products to fill in:** demo URLs, PayPal links and prices (Q Human and Q Transition have none yet; Q F&B uses the demo-request form `/products/q-fnb/demo` and a "contact" buy button).
5. **Web Dev page imagery** is still the old artwork ("Build a Website CTA", "not just a website"); needs new/commissioned images.
6. **Still to decide/do:** About/team page, client logos, testimonials (owner content); optional `/work` index page; hide or demote "Mobile App Development" on the Contact form (kept for now); the Services page and home page may still carry old wording in places not grepped (search "website", "app") ; Open Graph tags per product/case study (SPA, same limitation as project pages).
7. Carried over from 2026-12-13: Maharaja City still needs gallery/credits and the budget decision; Bad Mary and Mr President need project pages; Maharaja City must exist in the AI Film Showcase tab for the PROJECT DETAILS button.

### Tech debt noticed
- `AdminSections.tsx` (~1,400 lines), `App.tsx` (~1,200 lines) and `ContactPage.tsx` (~1,750 lines) are large; the repeated pattern (state + refresh + save/delete in `App.tsx`, prop drilling through `AppShell`) now exists for `ai_projects`, `products` and `case_studies` and could be extracted into one generic hook.
- Helpers `inputClass`, `PairList`, `slugify`, `moveItem` are exported from `AdminProjects.tsx` and reused by the other admin tabs; consider moving them to a shared file.

---

## Status Report (2026-12-13)

### Done
- **AI film project pages (unlisted).** Prospective-client links at `/projects/<slug>`, built from one reusable template (`src/pages/AIProjectPage.tsx`) and a content file (`src/lib/aiProjects.ts`). Sections: hero, YouTube film, about, "How we made it" pipeline, tools, key facts, gallery, credits, CTA. Gallery, credits, tools and facts are hidden when empty.
- **Toggle:** each project has `enabled`. When enabled and the featured film on the AI Video page matches its YouTube ID, a **PROJECT DETAILS** button appears there. Films without a project page show no button. Pages are not in the nav.
- **Maharaja City** page filled with real content (writeup, process, tools, facts). Per-page browser title and meta description are set.
- Routing: `ai-project` page key; `/projects/<slug>` resolved in `App.tsx`; unknown or disabled slugs fall back to home.

### Open items / needs action
1. **Add Maharaja City to the AI Film Showcase** admin tab (YouTube ID `SsriMnaU4nE`), otherwise the PROJECT DETAILS button will not show on the AI Video page.
2. **Maharaja City still needs:** gallery images (character sheets, cityscapes, hover vehicles), credits, and a decision on whether to show the $6,000 budget. Confirm "Seedance" vs "Seedance 2.5" wording.
3. **Bad Mary and Mr President:** need YouTube link, writeup, process steps, tools, facts, images. Add as new entries in `AI_PROJECTS`.
4. **Not yet checked in a browser** (the Chrome extension was not connected). Check desktop and mobile at `/projects/maharaja-city`.
5. **Link-preview tags:** WhatsApp and LinkedIn read the default share image, not the per-project one (SPA). Optional fix: a Vercel rewrite serving per-project Open Graph tags.
6. **Admin CMS for project pages is built** (admin > **Project Pages** tab): create, edit, enable/disable, delete, image upload, reorder steps and gallery. **Apply migration `20261213120000_ai_projects.sql` in Supabase** (SQL editor); it also seeds Maharaja City. Until it is applied the site uses the built-in copy in `aiProjects.ts` (`DEFAULT_AI_PROJECTS`) and the tab cannot save. Not yet tested against the live database.
7. Optional: point the Maharaja City home carousel slide at its project page.
---

## Status Report (2026-11-30)

### Done
- **Home page hero is now a featured carousel** (Netflix-style). Each slide has a badge, project name, short writeup and a VIEW NOW button. Slides are managed in the admin (**Featured (Home)** tab) and can use a YouTube thumbnail or a custom image. Built-in defaults show until the migration is applied. Seed slides: MAHARAJA CITY (AI Video), Avengers EN to HI (AI Dubbing), Alpha Executive Business Center (Latest Web Project).
- **Admin housekeeping:** showcase videos were split into separate **AI Dubbing Showcase** (`media_player`) and **AI Film Showcase** (`ai_video`) tabs, each with its own list, add form and per-section ordering. "Dubbing & Media Portfolio" was renamed **Portfolio Items (Media)**.
- **Admin login** verified working (the earlier failure was an invalid password in Supabase Auth, not a code issue).
- **Site expansion pulled in:** Services, Products, Contact, Q F&B (+ demo funnel), Q Transition, Audio Plugins/Software, Healthcare and Social Media pages, light/dark theme, WhatsApp widget.
- Local `node_modules` was corrupted and rebuilt with a clean `npm ci`. `tsc` and `vite build` pass.

### Open items / needs action
1. **Apply the migration** `20261130120000_featured_items.sql` in Supabase (SQL editor). Until then the Featured admin tab cannot save and the home page uses built-in defaults.
2. **Prepare thumbnails** (16:9, about 1920x1080, subject on the right; the left side is darkened for text) and **decide the featured slides** (recommend 4 to 6). Upload via Featured (Home) > custom image.
3. **MAHARAJA CITY description is a placeholder**; replace it with the real writeup.
4. **Add Maharaja City to the AI Film Showcase** tab so the video exists on the AI Video page its slide links to.
5. **Decide link destinations.** Currently every slide goes to a site page. Recommended: video slides open the page with that exact video selected (needs a small build), and the web-project slide opens the live site or case-study popup.
6. Three deleted files remain uncommitted in the working tree: `public/Content Creators.png`, `public/Marketing Agencies.png`, `public/Media & Entertainment.png`. Commit the deletion or restore them.

### Known issues / tech debt
- The dubbing showcase section is stored as `media_player` (legacy name); renaming to `ai_dubbing` needs a SQL update plus two small code edits.
- `quantum_shift` and `interactive_demo` video sections are referenced in code (`CapabilitySections.tsx`) but have no data and are not rendered on any page; `HeroSections.tsx`/`MediaPlayer.tsx` are currently unused.
- **Security:** the local `.env` holds the database password, JWT secret and service keys. Some were echoed into a Claude Code session transcript on 2026-11-30; rotate them in Supabase if that transcript is stored or shared. `.env` is gitignored.

---

## 1. Overview & Business Domain
**Quantum Climb** is an AI studio and lab building AI-powered digital products, media, experiences and marketing. Offerings:
*   **AI Dubbing & voice cloning**: lip-synced multilingual dubbing for global media.
*   **AI Video**: cinematic films, trailers and commercials.
*   **Web development** and **Social & Digital Marketing / Healthcare Digital Growth** services.
*   **Products**: Q F&B (restaurant platform, private demo funnel), Q Transition and the Q HUMAN audio plugins.

---

## 2. Technical Stack
The application is built using a modern, performant web stack:

*   **Frontend Framework**: React 19 (TypeScript)
*   **Build Tool**: Vite v6
*   **Styling**: Tailwind CSS v4 (offering high performance and streamlined configurations)
*   **Animations**: Motion (formerly Framer Motion) for slick, hardware-accelerated micro-animations and reveal transitions
*   **Icons**: Lucide React
*   **Database & Auth Backend**: Supabase (PostgreSQL, Supabase Auth, Supabase Storage)
*   **Large File Uploads**: `tus-js-client` for resumable, chunked uploads
*   **AI Integration**: Pre-configured with `@google/genai` for future Google Gemini API integrations

---

## 3. Architecture & Project Structure
The frontend architecture follows a component-based layout driven by state-based routing.

```
Qlimb/
├── public/                 # Static assets (images/, docs/ PDF catalogues)
├── supabase/
│   └── migrations/         # SQL for schema & RLS (portfolio, site_videos, project_inquiries, featured_items, ai_projects, products, case_studies)
├── src/
│   ├── main.tsx            # Entry point (ThemeProvider + App)
│   ├── App.tsx             # Root: routing, auth, Supabase data + handlers
│   ├── index.css, theme.css
│   ├── lib/
│   │   ├── supabase.ts     # Client, types (PortfolioItem, SiteVideo, FeaturedItem), media helpers
│   │   ├── featured.ts     # Featured defaults, link keys, thumbnail resolution
│   │   ├── aiProjects.ts   # AI film project pages (/projects/<slug>)
│   │   ├── products.ts     # Product catalogue (/products/<slug>), PayPal/link validation
│   │   ├── caseStudies.ts  # Case studies (/work/<slug>)
│   │   └── theme.tsx       # Light/dark theme
│   ├── components/         # AppShell (nav/layout/route switch), FeaturedCarousel, MediaPlayer, ContactModal, WhatsAppWidget, ...
│   ├── pages/              # Home, Services, AIDubbing, AIVideo, WebDev, Products, QFnB(+Demo), QTransition, Audio*, Healthcare, SocialMedia, Contact
│   └── sections/           # AdminSections (admin dashboard), Portfolio, Closure, Legal, healthcare/, social-media/, ...
```


---

## 4. Database Schema & Policies
The Supabase database schema consists of these primary tables (plus `project_inquiries` for contact submissions):

```mermaid
erDiagram
    admin_users {
        uuid user_id PK
        text email UK
        timestamptz created_at
    }
    portfolio_items {
        uuid id PK
        text content_type
        text title
        text slug UK
        text description
        text media_url
        text thumbnail_url
        text external_url
        text tags
        integer sort_order
        boolean is_featured
        boolean is_published
        jsonb metadata
        uuid created_by FK
        timestamptz created_at
        timestamptz updated_at
    }
    site_videos {
        uuid id PK
        text section
        text video_url
        text thumbnail_url
        text title
        text description
        integer sort_order
        timestamptz created_at
        timestamptz updated_at
    }

    featured_items {
        uuid id PK
        text eyebrow "badge"
        text title "project name"
        text description
        text image_url "custom image"
        text video_url "YouTube link for thumbnail"
        text cta_label
        text link_target "page key or URL"
        integer sort_order
        boolean is_published
        timestamptz created_at
        timestamptz updated_at
    }

    auth_users ||--o| admin_users : "references auth.users"
    auth_users ||--o| portfolio_items : "created_by references auth.users"
```

### Security & Row-Level Security (RLS)
The database enforces strict RLS policies to safeguard uploads and portfolio management:
*   **Anonymous Reads**: Unauthenticated users can view published portfolio items, published featured items (`is_published = true`) and site videos.
*   **Admin Access**: Writing, editing, or deleting items and videos requires the user's UUID to exist in the `admin_users` table.
*   **Bootstrap Mode**: If no admin users exist yet, the first user to sign in can claim admin access (`private.bootstrap_open()`).

---

## 5. Media Upload & Storage Logic
The app contains an advanced media pipeline that handles direct-to-cloud uploads to three Supabase storage buckets:
1.  `portfolio-images` (max 50 MB)
2.  `portfolio-audio` (max 150 MB)
3.  `portfolio-videos` (max 500 MB)

### Resumable Upload Gateway
In [App.tsx](src/App.tsx), uploads are split by size:
*   **Small Files (≤ 6 MB)**: Uploaded using standard multipart `XMLHttpRequest` or Supabase SDK `upload()`.
*   **Large Files (> 6 MB)**: Processed via the **TUS Resumable Protocol** using `tus-js-client`. This ensures chunked uploads that can recover gracefully from network interruptions, which is essential for high-definition video files up to 500MB.

---

## 6. Development Workflow
The workspace includes:
*   `npm run dev`: Starts the Vite development server (port 3000, host 0.0.0.0).
*   `npm run build`: Bundles the React application for production.
*   `npm run lint`: TypeScript verification via `tsc --noEmit`.
