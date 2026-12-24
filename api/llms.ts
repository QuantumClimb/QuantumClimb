import { SERVICES, SITE, ORG_DESCRIPTION, fetchRows, productPath } from "./_lib";

export const config = { runtime: "edge" };

export default async function handler(): Promise<Response> {
  const [products, studies, films] = await Promise.all([fetchRows("products"), fetchRows("case_studies"), fetchRows("ai_projects")]);
  const line = (path: string, name: string, desc?: string) => `- [${name}](${SITE}${path})${desc ? `: ${desc}` : ""}`;
  const out = [
    "# Quantum Climb",
    "",
    `> ${ORG_DESCRIPTION}`,
    "",
    "## Services",
    ...SERVICES.map((s) => line(s.path, s.heading, s.description)),
    ...(products.length ? ["", "## Products", ...products.map((p) => line(productPath(p), p.name, p.tagline))] : []),
    ...(studies.length ? ["", "## Case studies", ...studies.map((c) => line(`/work/${c.slug}`, c.title, c.tagline))] : []),
    ...(films.length ? ["", "## AI film projects", ...films.map((f) => line(`/projects/${f.slug}`, f.title, f.tagline))] : []),
    "",
    "## Optional",
    line("/contact", "Contact", "Start a project or ask a question"),
    `- [Machine-readable catalogue (JSON)](${SITE}/catalogue.json)`,
    `- [Sitemap](${SITE}/sitemap.xml)`,
    "",
  ].join("\n");
  return new Response(out, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, s-maxage=600, stale-while-revalidate=3600" } });
}
