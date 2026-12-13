# Quantum Climb - Project Analysis & Status

Technical analysis and current status of the **Quantum Climb** website (quantum-climb.com). Last updated: 2026-12-13.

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
│   └── migrations/         # SQL for schema & RLS (portfolio, site_videos, project_inquiries, featured_items)
├── src/
│   ├── main.tsx            # Entry point (ThemeProvider + App)
│   ├── App.tsx             # Root: routing, auth, Supabase data + handlers
│   ├── index.css, theme.css
│   ├── lib/
│   │   ├── supabase.ts     # Client, types (PortfolioItem, SiteVideo, FeaturedItem), media helpers
│   │   ├── featured.ts     # Featured defaults, link keys, thumbnail resolution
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
