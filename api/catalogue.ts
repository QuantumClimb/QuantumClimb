import { publicContent, SITE, ORG_NAME, ORG_DESCRIPTION, arr, absoluteUrl, productPath, youTubeId, type Row } from "./_lib";

export const config = { runtime: "edge" };

// Read-only JSON for agents and partners: everything public, nothing private.
export default async function handler(): Promise<Response> {
  const { services, products, studies, films } = await publicContent();
  const body = {
    organization: { name: ORG_NAME, url: `${SITE}/`, description: ORG_DESCRIPTION, contact: `${SITE}/contact` },
    services: services.map((s) => ({ name: s.heading, url: SITE + s.path, description: s.description, capabilities: s.tags ?? [], details: s.points ?? [] })),
    products: products.map((p: Row) => ({
      name: p.name, url: SITE + productPath(p), category: p.category, headline: p.headline, description: p.tagline,
      status: p.status, features: arr<Row>(p.features).map((f) => f.title), platforms: arr(p.tags),
      demoUrl: p.demo_url || null, price: p.price_label || null, purchase: p.purchase_type,
    })),
    caseStudies: studies.map((c: Row) => ({
      title: c.title, url: `${SITE}/work/${c.slug}`, client: c.client, sector: c.sector, summary: c.tagline,
      services: arr(c.services), stack: arr(c.stack), results: arr<Row>(c.results),
      liveUrl: c.live_url || null, overview: arr(c.overview),
      built: arr<Row>(c.capabilities).map((item) => ({ title: item.title, text: item.text })),
      image: c.hero_image ? absoluteUrl(c.hero_image) : null, screenshots: arr<string>(c.gallery).map(absoluteUrl),
    })),
    films: films.map((f: Row) => ({
      title: f.title, url: `${SITE}/projects/${f.slug}`, summary: f.tagline, tools: arr(f.tools),
      video: youTubeId(f.video_url) ? `https://www.youtube.com/watch?v=${youTubeId(f.video_url)}` : null,
    })),
  };
  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "cache-control": "public, s-maxage=600, stale-while-revalidate=3600",
    },
  });
}
