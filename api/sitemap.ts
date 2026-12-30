import { publicContent, SITE, esc, arr, absoluteUrl, productPath, type Row } from "./_lib";

import { PLAYYPALS } from "../src/lib/playyPals";

export const config = { runtime: "edge" };

export default async function handler(): Promise<Response> {
  const { services, products, studies, films, otherPages } = await publicContent();
  const entries: { path: string; lastmod?: string; images?: string[] }[] = [
    { path: "/" },
    ...services.map((s) => ({ path: s.path })),
    ...otherPages.map((p) => ({ path: p.path })),
    ...(services.some((s) => s.key === "ai-video") ? [{ path: PLAYYPALS.path }] : []),
    ...products.map((p: Row) => ({ path: productPath(p), lastmod: p.updated_at })),
    ...studies.map((c: Row) => ({ path: `/work/${c.slug}`, lastmod: c.updated_at, images: arr<string>(c.gallery) })),
    ...films.map((f: Row) => ({ path: `/projects/${f.slug}`, lastmod: f.updated_at })),
  ];
  const seen = new Set<string>();
  const urls = entries
    .filter((e) => (seen.has(e.path) ? false : seen.add(e.path)))
    .map((e) => `  <url><loc>${esc(SITE + (e.path === "/" ? "/" : e.path))}</loc>${e.lastmod ? `<lastmod>${esc(String(e.lastmod).slice(0, 10))}</lastmod>` : ""}${(e.images ?? []).map((url) => `<image:image><image:loc>${esc(absoluteUrl(url))}</image:loc></image:image>`).join("")}</url>`)
    .join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`, {
    headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, s-maxage=600, stale-while-revalidate=3600" },
  });
}
