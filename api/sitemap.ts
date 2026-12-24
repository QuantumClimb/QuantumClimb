import { SERVICES, OTHER_PAGES, SITE, esc, fetchRows, productPath, type Row } from "./_lib";

export const config = { runtime: "edge" };

export default async function handler(): Promise<Response> {
  const [products, studies, films] = await Promise.all([fetchRows("products"), fetchRows("case_studies"), fetchRows("ai_projects")]);
  const entries: { path: string; lastmod?: string }[] = [
    { path: "/" },
    ...SERVICES.map((s) => ({ path: s.path })),
    ...OTHER_PAGES.map((p) => ({ path: p.path })),
    ...products.map((p: Row) => ({ path: productPath(p), lastmod: p.updated_at })),
    ...studies.map((c: Row) => ({ path: `/work/${c.slug}`, lastmod: c.updated_at })),
    ...films.map((f: Row) => ({ path: `/projects/${f.slug}`, lastmod: f.updated_at })),
  ];
  const seen = new Set<string>();
  const urls = entries
    .filter((e) => (seen.has(e.path) ? false : seen.add(e.path)))
    .map((e) => `  <url><loc>${esc(SITE + (e.path === "/" ? "/" : e.path))}</loc>${e.lastmod ? `<lastmod>${esc(String(e.lastmod).slice(0, 10))}</lastmod>` : ""}</url>`)
    .join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, s-maxage=600, stale-while-revalidate=3600" },
  });
}
