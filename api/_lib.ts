// Shared helpers for the crawler-facing endpoints (render, sitemap, llms.txt, catalogue.json).
// Files starting with "_" are not routes. These run on Vercel's edge runtime: Web APIs only.

export const SITE = (process.env.SITE_URL || "https://www.quantum-climb.com").replace(/\/+$/, "");
export const ORG_NAME = "Quantum Climb";
export const ORG_DESCRIPTION =
  "Quantum Climb produces AI video and AI dubbing, and provides security, CMS and app development: security reviews, database and sign-in setup, and compliance readiness.";

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || "";
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || "";

// deno-lint-ignore no-explicit-any
export type Row = Record<string, any>;

/** Reads public rows through the same row-level security the website uses (anon key, enabled rows only). */
export async function fetchRows(table: string, extra = ""): Promise<Row[]> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return [];
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*&enabled=eq.true&order=sort_order.asc${extra}`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// ---- Visibility switches (admin "Visibility" tab). Keep the defaults in step with src/lib/visibility.ts. -------------

export type Visibility = Record<"work" | "web-dev" | "ai-video" | "ai-dubbing", boolean>;

export async function fetchVisibility(): Promise<Visibility> {
  const result: Visibility = { work: false, "web-dev": true, "ai-video": true, "ai-dubbing": true };
  if (!SUPABASE_URL || !SUPABASE_KEY) return result;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/site_visibility?select=key,visible`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    });
    const rows = res.ok ? await res.json() : [];
    for (const row of Array.isArray(rows) ? rows : []) if (row.key in result) result[row.key as keyof Visibility] = Boolean(row.visible);
  } catch {
    // Keep the defaults.
  }
  return result;
}

/** One section of the text edited in admin (table `site_content`), or an empty object. */
export async function fetchContent(key: string): Promise<Row> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return {};
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/site_content?select=value&key=eq.${encodeURIComponent(key)}`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    });
    const rows = res.ok ? await res.json() : [];
    return rows?.[0]?.value ?? {};
  } catch {
    return {};
  }
}

/** Service cards as edited in the admin "Text & Images" tab. */
const fetchServiceCards = async (): Promise<Row> => (await fetchContent("home.services")).cards ?? {};

/** Published websites shown on the Our Work page. */
export async function fetchWebsites(): Promise<Row[]> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return [];
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/portfolio_items?select=title,description,external_url&content_type=eq.website&is_published=eq.true&order=sort_order.asc`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    });
    const data = res.ok ? await res.json() : [];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

/** Everything a visitor can currently see; hidden sections come back empty. */
export async function publicContent() {
  const [visibility, cards, products, studies, films] = await Promise.all([
    fetchVisibility(), fetchServiceCards(), fetchRows("products"), fetchRows("case_studies"), fetchRows("ai_projects"),
  ]);
  return {
    visibility,
    services: SERVICES.filter((s) => visibility[s.key as keyof Visibility]).map((s) => {
      const card = cards[s.key];
      // Card titles are shown in capitals, so only a real rewording replaces the heading.
      const renamed = card?.title && card.title.toUpperCase() !== s.heading.toUpperCase();
      return { ...s, heading: renamed ? card.title : s.heading, description: card?.description || s.description };
    }),
    otherPages: OTHER_PAGES.filter((p) => p.key !== "products" || visibility.work),
    products: visibility.work ? products : [],
    studies: visibility["web-dev"] ? studies : [],
    films: visibility["ai-video"] ? films : [],
  };
}

/** Site-relative image paths made absolute, for crawlers. */
export const absoluteUrl = (url: string) => (url.startsWith("/") ? SITE + url : url);

export const esc = (value: unknown) =>
  String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const arr = <T = string>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

export const abs = (path: string) => (/^https?:\/\//i.test(path) ? path : `${SITE}${path.startsWith("/") ? "" : "/"}${path}`);

const YT = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([a-zA-Z0-9_-]{11})/;
export const youTubeId = (url: string | null | undefined) => (url ? YT.exec(url.trim())?.[1] ?? null : null);

// ---- Static pages --------------------------------------------------------------------------------------------------

export type StaticPage = {
  path: string;
  /** Legacy ?page= key used by the single-page app. */
  key: string;
  title: string;
  description: string;
  heading: string;
  tags?: string[];
  points?: string[];
};

export const SERVICES: StaticPage[] = [
  {
    path: "/services/ai-video", key: "ai-video",
    title: "AI Video Production | Quantum Climb",
    description: "AI-powered video production, branded content, campaigns and visual experiences.",
    heading: "AI Video",
    tags: ["Cinematic Generation", "Branded Campaigns", "Concept Films", "Visual Synthesis"],
  },
  {
    path: "/services/ai-dubbing", key: "ai-dubbing",
    title: "AI Dubbing & Voice Localization | Quantum Climb",
    description: "Multilingual dubbing, voice localization and audio post-production for global content.",
    heading: "AI Dubbing & Localization",
    tags: ["Voice Cloning", "Lip-Sync Alignment", "Studio Post-Production", "Multilingual Delivery"],
  },
  {
    path: "/services/web-dev", key: "web-dev",
    title: "Website Security, CMS & App Development | Quantum Climb",
    description: "Security and content management for websites and apps you have already built: security reviews, database and sign-in setup, compliance readiness, admin dashboards and app development.",
    heading: "Security, CMS & App Development",
    tags: ["Security Reviews", "Database Setup", "Sign-in Providers", "CMS", "App Development"],
    points: [
      "Security review: find and fix exposed keys, open data, weak access rules and unprotected forms.",
      "Compliance readiness: privacy policy, cookie consent and data handling reviewed against the rules that apply to you.",
      "Sign-in providers: email, Google and other logins set up with roles and permissions.",
      "Database setup: a structured, backed-up database protected by row-level security.",
      "Content management: an admin panel to edit pages, products and media without touching code.",
      "App development: web and mobile apps built on the same secure database, sign-in and admin foundations.",
      "Managed and monitored: ongoing updates, backups and reviews after launch.",
    ],
  },
];

export const OTHER_PAGES: StaticPage[] = [
  { path: "/products", key: "products", title: "Our Work | Quantum Climb", description: "Websites Quantum Climb has delivered and apps it is building.", heading: "Our Work" },
  { path: "/about", key: "about", title: "About Us | Quantum Climb", description: "Who Quantum Climb is: experience, crew and awards.", heading: "About Quantum Climb" },
  { path: "/contact", key: "contact", title: "Contact | Quantum Climb", description: "Tell us about your project. Quantum Climb will get back to you.", heading: "Contact Quantum Climb" },
];

/** Legacy ?page= key -> clean path (everything the app can show). */
export const KEY_TO_PATH: Record<string, string> = {
  ...Object.fromEntries([...SERVICES, ...OTHER_PAGES].map((p) => [p.key, p.path])),
  services: "/",
  "audio-plugins": "/audio-plugins",
  "q-fnb": "/products/q-fnb",
  "q-transition": "/products/q-transition",
  "ai-dubbing": "/services/ai-dubbing",
  home: "/",
};

/** Where a product with a hand-built page lives. Standard products live at /products/<slug>. */
export function productPath(product: Row): string {
  switch (product.detail_page) {
    case "audio-plugins": return "/audio-plugins";
    case "q-fnb": return "/products/q-fnb";
    case "q-transition": return "/products/q-transition";
    default: return `/products/${product.slug}`;
  }
}

// ---- HTML ----------------------------------------------------------------------------------------------------------

export const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: ORG_NAME,
  url: `${SITE}/`,
  logo: `${SITE}/logo.png`,
  sameAs: ["https://www.linkedin.com/in/quantumclimb/", "https://www.instagram.com/quantum.climb"],
  description: ORG_DESCRIPTION,
  knowsAbout: [
    "AI dubbing", "voice cloning", "media localization", "AI video production", "generative AI filmmaking",
    "website security", "data protection compliance", "authentication", "databases", "content management systems",
  ],
};

const NAV: [string, string][] = [
  ["/", "Home"], ["/products", "Our Work"], ["/about", "About"], ["/contact", "Contact"],
];

export type PageInput = {
  title: string;
  description: string;
  path: string;
  heading: string;
  body: string;
  image?: string;
  ogType?: string;
  jsonLd?: object[];
  noindex?: boolean;
  /** Set when the Our Work section is switched off, to drop it from the menu. */
  hideWork?: boolean;
};

export function htmlPage(p: PageInput): string {
  const url = abs(p.path === "/" ? "/" : p.path);
  const image = abs(p.image || "/share-image.png");
  const ld = [organizationLd, ...(p.jsonLd ?? [])]
    .map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`)
    .join("\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
<link rel="canonical" href="${esc(url)}">
${p.noindex ? '<meta name="robots" content="noindex">' : ""}
<meta property="og:type" content="${esc(p.ogType || "website")}">
<meta property="og:site_name" content="${ORG_NAME}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:image" content="${esc(image)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(p.title)}">
<meta name="twitter:description" content="${esc(p.description)}">
<meta name="twitter:image" content="${esc(image)}">
${ld}
</head>
<body>
<header><nav aria-label="Main">${NAV.filter(([href]) => !(p.hideWork && href === "/products")).map(([href, label]) => `<a href="${href}">${label}</a>`).join(" | ")}</nav></header>
<main>
<h1>${esc(p.heading)}</h1>
${p.body}
</main>
<footer><p>${ORG_NAME}. <a href="/contact">Contact us</a>. <a href="/llms.txt">llms.txt</a> | <a href="/catalogue.json">catalogue.json</a> | <a href="/sitemap.xml">Sitemap</a></p></footer>
</body>
</html>`;
}

export const htmlResponse = (html: string, status = 200) =>
  new Response(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, s-maxage=300, stale-while-revalidate=3600",
      "x-robots-tag": status === 200 ? "all" : "noindex",
    },
  });

export const link = (path: string, label: string) => `<a href="${esc(path)}">${esc(label)}</a>`;

export const paragraphs = (items: unknown) => arr<string>(items).map((t) => `<p>${esc(t)}</p>`).join("\n");

export const list = (items: string[]) => (items.length ? `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>` : "");
