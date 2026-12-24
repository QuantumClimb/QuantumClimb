// Shared helpers for the crawler-facing endpoints (render, sitemap, llms.txt, catalogue.json).
// Files starting with "_" are not routes. These run on Vercel's edge runtime: Web APIs only.

export const SITE = (process.env.SITE_URL || "https://www.quantum-climb.com").replace(/\/+$/, "");
export const ORG_NAME = "Quantum Climb";
export const ORG_DESCRIPTION =
  "Quantum Climb builds AI-powered digital products, media and experiences: AI dubbing and localization, AI video production, CMS, database and security platforms, audio software and plugins, healthcare digital growth, and social media and digital marketing.";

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
    path: "/services/ai-dubbing", key: "ai-dubbing",
    title: "AI Dubbing & Voice Localization | Quantum Climb",
    description: "Multilingual dubbing, voice localization and audio post-production for global content.",
    heading: "AI Dubbing & Localization",
    tags: ["Voice Cloning", "Lip-Sync Alignment", "Studio Post-Production", "Multilingual Delivery"],
  },
  {
    path: "/services/ai-video", key: "ai-video",
    title: "AI Video Production | Quantum Climb",
    description: "AI-powered video production, branded content, campaigns and visual experiences.",
    heading: "AI Video",
    tags: ["Cinematic Generation", "Branded Campaigns", "Concept Films", "Visual Synthesis"],
  },
  {
    path: "/services/web-dev", key: "web-dev",
    title: "CMS, Database & Security Platforms | Quantum Climb",
    description: "Content management systems, databases, admin dashboards and security, so your team controls its content and your data stays protected.",
    heading: "CMS, Data & Security",
    tags: ["CMS Platforms", "Databases & APIs", "Access Control", "Security Reviews"],
    points: [
      "Content management: admin dashboards that let your team edit pages, products and media without touching code.",
      "Databases and APIs: structured, backed-up data models with clean APIs for your site, apps and tools.",
      "Security and access control: authentication, roles and row-level security so people only see and change what they should.",
      "Admin and workflow platforms: internal systems built around how your business actually runs.",
      "Migration and integration: move off fragile setups and connect payments, email, CRMs and other systems safely.",
      "Managed and monitored: ongoing updates, backups and reviews so the platform stays fast and secure after launch.",
    ],
  },
  {
    path: "/services/audio-software", key: "audio-software",
    title: "Audio Software & Plugin Development | Quantum Climb",
    description: "Custom audio software, VST3 plugins, DSP systems and intelligent music technology.",
    heading: "Audio Software & Plugin Development",
    tags: ["VST3 Architecture", "DSP Algorithms", "Vocal Humanization", "Music Intelligence"],
  },
  {
    path: "/services/healthcare-digital-growth", key: "healthcare",
    title: "Healthcare Digital Growth | Doctor Branding, Clinic Websites & Medical LMS | Quantum Climb",
    description: "Doctor branding, clinic websites, healthcare e-commerce, medical learning platforms and international patient engagement.",
    heading: "Healthcare Digital Growth",
    tags: ["Doctor Branding", "Clinic Websites", "Medical LMS", "CRM & Automation"],
  },
  {
    path: "/services/social-media-marketing", key: "social-media",
    title: "Social Media & Digital Marketing | Quantum Climb",
    description: "Strategic social media marketing, compelling content and targeted campaigns across LinkedIn, Instagram, TikTok and Facebook.",
    heading: "Social Media & Digital Marketing",
    tags: ["Social Strategy", "Content & Reels", "Paid Campaigns", "Analytics"],
  },
];

export const OTHER_PAGES: StaticPage[] = [
  { path: "/services", key: "services", title: "Services | Quantum Climb", description: ORG_DESCRIPTION, heading: "Services" },
  { path: "/products", key: "products", title: "Products | Quantum Climb", description: "Proprietary Quantum Climb products spanning hospitality technology, AI audio and creative digital systems.", heading: "Products" },
  { path: "/contact", key: "contact", title: "Contact | Quantum Climb", description: "Tell us about your project. Quantum Climb will get back to you.", heading: "Contact Quantum Climb" },
];

/** Legacy ?page= key -> clean path (everything the app can show). */
export const KEY_TO_PATH: Record<string, string> = {
  ...Object.fromEntries([...SERVICES, ...OTHER_PAGES].map((p) => [p.key, p.path])),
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
  description: ORG_DESCRIPTION,
  knowsAbout: [
    "AI dubbing", "voice cloning", "media localization", "AI video production", "generative AI filmmaking",
    "content management systems", "databases", "web security", "VST3 audio plugins", "healthcare digital marketing",
  ],
};

const NAV: [string, string][] = [
  ["/", "Home"], ["/services", "Services"], ["/products", "Products"], ["/contact", "Contact"],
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
<header><nav aria-label="Main">${NAV.map(([href, label]) => `<a href="${href}">${label}</a>`).join(" | ")}</nav></header>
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
