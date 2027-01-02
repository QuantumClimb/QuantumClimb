// Crawler-facing HTML for every public page. vercel.json routes known search / AI / social crawlers here;
// people (and any other client) get the normal single-page app. Content comes from the same database as the site,
// so admin edits show up within minutes and nothing has to be rebuilt.
import { absoluteUrl,
  OTHER_PAGES, KEY_TO_PATH, SERVICES, ORG_DESCRIPTION, abs, arr, esc, fetchRows, htmlPage, htmlResponse, link, list,
  paragraphs, productPath, youTubeId, fetchVisibility, fetchWebsites, fetchContent, publicContent, type PageInput, type Row,
} from "./_lib";

export const config = { runtime: "edge" };

const notFound = () =>
  htmlResponse(
    htmlPage({ title: "Page not found | Quantum Climb", description: "This page does not exist.", path: "/", heading: "Page not found", body: `<p>${link("/", "Return to the home page")}.</p>`, noindex: true, hideWork: true }),
    404,
  );

const pairs = (rows: Row[], a: string, b: string) => rows.filter((r) => r?.[a] && r?.[b]).map((r) => `<strong>${esc(r[a])}</strong>: ${esc(r[b])}`);

function productPage(p: Row, path: string): PageInput {
  const features = arr<Row>(p.features).filter((f) => f?.title).map((f) => `<strong>${esc(f.title)}</strong>${f.text ? `: ${esc(f.text)}` : ""}`);
  const links: string[] = [];
  if (p.demo_url) links.push(link(p.demo_url, p.demo_label || "Demo"));
  if (p.docs_url) links.push(link(p.docs_url, "Documentation"));
  const body = [
    p.headline ? `<p><strong>${esc(p.headline)}</strong></p>` : "",
    p.tagline ? `<p>${esc(p.tagline)}</p>` : "",
    paragraphs(p.description),
    features.length ? `<h2>Features</h2>${list(features)}` : "",
    arr(p.tags).length ? `<p>${arr<string>(p.tags).map(esc).join(" · ")}</p>` : "",
    pairs(arr<Row>(p.facts), "label", "value").length ? `<h2>Details</h2>${list(pairs(arr<Row>(p.facts), "label", "value"))}` : "",
    p.price_label ? `<p>Price: ${esc(p.price_label)}</p>` : "",
    p.status && p.status !== "available" ? `<p>Status: ${esc(p.status)}</p>` : "",
    links.length ? list(links) : "",
    `<p>${link("/products", "All our work")}</p>`,
  ].join("\n");
  return {
    title: `${p.name} | Quantum Climb Products`,
    description: p.seo_description || p.tagline || ORG_DESCRIPTION,
    path,
    heading: p.name,
    body,
    image: p.image || undefined,
    ogType: "product",
    jsonLd: [{
      "@context": "https://schema.org",
      "@type": "Product",
      name: p.name,
      description: p.seo_description || p.tagline || undefined,
      image: p.image ? abs(p.image) : undefined,
      url: abs(path),
      category: p.category || undefined,
      brand: { "@type": "Brand", name: "Quantum Climb" },
    }],
  };
}

function caseStudyPage(c: Row): PageInput {
  const path = `/work/${c.slug}`;
  const body = [
    c.tagline ? `<p><strong>${esc(c.tagline)}</strong></p>` : "",
    [c.client, c.sector, c.year].filter(Boolean).length ? `<p>${[c.client, c.sector, c.year].filter(Boolean).map(esc).join(" · ")}</p>` : "",
    arr(c.services).length ? `<p>Services: ${arr<string>(c.services).map(esc).join(", ")}</p>` : "",
    arr(c.overview).length ? `<h2>Overview</h2>${paragraphs(c.overview)}` : "",
    arr(c.challenge).length ? `<h2>The challenge</h2>${paragraphs(c.challenge)}` : "",
    arr(c.solution).length ? `<h2>The solution</h2>${paragraphs(c.solution)}` : "",
    pairs(arr<Row>(c.capabilities), "title", "text").length ? `<h2>What we built</h2>${list(pairs(arr<Row>(c.capabilities), "title", "text"))}` : "",
    pairs(arr<Row>(c.results), "value", "label").length ? `<h2>Results</h2>${list(pairs(arr<Row>(c.results), "value", "label"))}` : "",
    arr(c.gallery).length
      ? `<h2>Screenshots</h2>${arr<string>(c.gallery).map((url, i) => `<p><img src="${esc(absoluteUrl(url))}" alt="${esc(`${c.title} ${/mobile\.\w+$/i.test(url) ? "on a phone" : `screenshot ${i + 1}`}`)}" /></p>`).join("")}`
      : "",
    arr(c.stack).length ? `<p>Technology: ${arr<string>(c.stack).map(esc).join(", ")}</p>` : "",
    c.quote ? `<blockquote>${esc(c.quote)}${c.quote_author ? `<footer>${esc(c.quote_author)}${c.quote_role ? `, ${esc(c.quote_role)}` : ""}</footer>` : ""}</blockquote>` : "",
    c.live_url ? `<p>${link(c.live_url, "Visit the live site")}</p>` : "",
    `<p>${link("/services/web-dev", "Security, CMS & App Development services")}</p>`,
  ].join("\n");
  return {
    title: `${c.title} | Case Study | Quantum Climb`,
    description: c.seo_description || c.tagline || ORG_DESCRIPTION,
    path,
    heading: c.title,
    body,
    image: c.hero_image || undefined,
    ogType: "article",
    jsonLd: [{
      "@context": "https://schema.org",
      "@type": "Article",
      headline: c.title,
      description: c.seo_description || c.tagline || undefined,
      image: c.hero_image ? abs(c.hero_image) : undefined,
      url: abs(path),
      dateModified: c.updated_at || undefined,
      author: { "@type": "Organization", name: "Quantum Climb" },
      publisher: { "@type": "Organization", name: "Quantum Climb" },
    }],
  };
}

const awardLine = (a: Row) =>
  `<strong>${esc(a.result)}</strong>${a.category ? `: ${esc(a.category)}` : ""}, ${esc([a.event, a.year].filter(Boolean).join(" "))}`;

function filmPage(f: Row): PageInput {
  const path = `/projects/${f.slug}`;
  const id = youTubeId(f.video_url);
  const thumb = f.hero_image || (id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : undefined);
  const steps = arr<Row>(f.process).filter((s) => s?.title).map((s) => `<strong>${esc(s.title)}</strong>${s.text ? `: ${esc(s.text)}` : ""}`);
  const body = [
    f.tagline ? `<p><strong>${esc(f.tagline)}</strong></p>` : "",
    arr(f.meta).length ? `<p>${arr<string>(f.meta).map(esc).join(" · ")}</p>` : "",
    f.logline ? `<p>${esc(f.logline)}</p>` : "",
    arr(f.awards).length ? `<h2>Awards and selections</h2>${list(arr<Row>(f.awards).map(awardLine))}` : "",
    paragraphs(f.synopsis),
    steps.length ? `<h2>How we made it</h2>${list(steps)}` : "",
    arr(f.tools).length ? `<p>Tools: ${arr<string>(f.tools).map(esc).join(", ")}</p>` : "",
    pairs(arr<Row>(f.facts), "label", "value").length ? `<h2>Key facts</h2>${list(pairs(arr<Row>(f.facts), "label", "value"))}` : "",
    pairs(arr<Row>(f.credits), "role", "name").length ? `<h2>Credits</h2>${list(pairs(arr<Row>(f.credits), "role", "name"))}` : "",
    id ? `<p>${link(`https://www.youtube.com/watch?v=${id}`, "Watch the film on YouTube")}</p>` : "",
    arr(f.videos).length
      ? `<h2>Videos</h2>${list(arr<Row>(f.videos).filter((v) => youTubeId(v?.url)).map((v) => link(v.url, v.title || "Video")))}`
      : "",
    ...arr<Row>(f.apps).filter((a) => a?.name).map((a) =>
      `<h2>${esc(a.name)}</h2><p>${esc(a.text)}</p>${arr<string>(a.images).map((url, i) => `<p><img src="${esc(absoluteUrl(url))}" alt="${esc(`${a.name} screen ${i + 1}`)}" /></p>`).join("")}`),
    `<p>${link("/services/ai-video", "AI Video production services")}</p>`,
  ].join("\n");
  return {
    title: `${f.title} | Quantum Climb`,
    description: f.seo_description || f.tagline || ORG_DESCRIPTION,
    path,
    heading: f.title,
    body,
    image: thumb,
    ogType: "video.other",
    jsonLd: [{
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name: f.title,
      description: f.seo_description || f.logline || f.tagline || undefined,
      thumbnailUrl: thumb ? [abs(thumb)] : undefined,
      embedUrl: id ? `https://www.youtube.com/embed/${id}` : undefined,
      contentUrl: id ? `https://www.youtube.com/watch?v=${id}` : undefined,
      url: abs(path),
      uploadDate: f.created_at || undefined,
      creator: { "@type": "Organization", name: "Quantum Climb" },
      // Wins only: selections and nominations are not awards.
      award: arr<Row>(f.awards).filter((a) => a.result === "Winner").map((a) => [a.category, a.event, a.year].filter(Boolean).join(", ")),
    }],
  };
}

async function home(): Promise<PageInput> {
  const { services, products, studies, films } = await publicContent();
  const body = [
    `<p>${esc(ORG_DESCRIPTION)}</p>`,
    `<h2>Services</h2>${list(services.map((s) => `${link(s.path, s.heading)}: ${esc(s.description)}`))}`,
    products.length ? `<h2>Apps</h2>${list(products.map((p) => `${link(productPath(p), p.name)}: ${esc(p.tagline)}`))}` : "",
    studies.length ? `<h2>Case studies</h2>${list(studies.map((c) => `${link(`/work/${c.slug}`, c.title)}: ${esc(c.tagline)}`))}` : "",
    films.length ? `<h2>Projects</h2>${list(films.map((f) => `${link(`/projects/${f.slug}`, f.title)}: ${esc(f.tagline)}`))}` : "",
  ].join("\n");
  return {
    title: "Quantum Climb | AI Video, AI Dubbing & App Security",
    description: "AI video production, AI dubbing and localization, and security, CMS and app development. Award-winning AI animation. India and Malaysia.",
    path: "/",
    heading: "Quantum Climb",
    body,
  };
}

async function resolve(path: string): Promise<PageInput | null> {
  if (path === "/") return home();

  const service = SERVICES.find((s) => s.path === path);
  if (service) {
    const extra: string[] = [];
    if (service.key === "web-dev") {
      const studies = await fetchRows("case_studies");
      if (studies.length) extra.push(`<h2>Case studies</h2>${list(studies.map((c) => `${link(`/work/${c.slug}`, c.title)}: ${esc(c.tagline)}`))}`);
    }
    if (service.key === "ai-video") {
      const films = await fetchRows("ai_projects");
      if (films.length) extra.push(`<h2>Projects</h2>${list(films.map((f) => `${link(`/projects/${f.slug}`, f.title)}: ${esc(f.tagline)}`))}`);
    }
    return {
      title: service.title,
      description: service.description,
      path,
      heading: service.heading,
      body: [`<p>${esc(service.description)}</p>`, list((service.points ?? []).map(esc)), service.tags ? `<p>${service.tags.map(esc).join(" · ")}</p>` : "", ...extra, `<p>${link("/contact", "Start a project")}</p>`].join("\n"),
      jsonLd: [{ "@context": "https://schema.org", "@type": "Service", name: service.heading, description: service.description, provider: { "@type": "Organization", name: "Quantum Climb" }, url: abs(path) }],
    };
  }

  if (path === "/products") {
    const [products, websites] = await Promise.all([fetchRows("products"), fetchWebsites()]);
    const page = OTHER_PAGES.find((p) => p.path === "/products")!;
    const body = [
      websites.length ? `<h2>Websites</h2>${list(websites.map((w) => `${w.external_url ? link(w.external_url, w.title) : esc(w.title)}: ${esc(w.description)}`))}` : "",
      products.length ? `<h2>Apps</h2>${list(products.map((p) => `${link(productPath(p), p.name)}: ${esc(p.tagline)}`))}` : "",
    ].join("\n");
    return { title: page.title, description: page.description, path, heading: page.heading, body };
  }

  if (path === "/about") {
    const page = OTHER_PAGES.find((p) => p.path === "/about")!;
    const [about, films] = await Promise.all([fetchContent("about"), fetchRows("ai_projects")]);
    const awards = [
      ...films.flatMap((f) => arr<Row>(f.awards).map((a) => `${awardLine(a)}: ${link(`/projects/${f.slug}`, f.title)}`)),
      ...arr<Row>(about.awards).map((a) => `<strong>${esc(a.title)}</strong>${a.detail ? `: ${esc(a.detail)}` : ""}`),
    ];
    const body = [
      `<p>${esc(about.intro || ORG_DESCRIPTION)}</p>`,
      awards.length ? `<h2>Awards</h2>${list(awards)}` : "",
      about.experience ? `<h2>Experience</h2>${paragraphs(String(about.experience).split(/\n\s*\n/))}` : "",
      arr<Row>(about.crew).length ? `<h2>Crew</h2>${list(arr<Row>(about.crew).map((c) => `${esc(c.name)}${c.role ? `, ${esc(c.role)}` : ""}`))}` : "",
    ].join("\n");
    return { title: page.title, description: page.description, path, heading: page.heading, body };
  }

  if (path === "/contact") {
    const page = OTHER_PAGES.find((p) => p.path === "/contact")!;
    return { title: page.title, description: page.description, path, heading: page.heading, body: `<p>${esc(page.description)}</p>` };
  }

  // Standard and hand-built product pages.
  const productSlug = /^\/products\/([^/]+)$/.exec(path)?.[1];
  if (productSlug || path === "/audio-plugins") {
    const products = await fetchRows("products");
    const found = products.find((p) => productPath(p) === path) || products.find((p) => p.slug === productSlug);
    return found ? productPage(found, productPath(found)) : null;
  }

  const studySlug = /^\/work\/([^/]+)$/.exec(path)?.[1];
  if (studySlug) {
    const found = (await fetchRows("case_studies", `&slug=eq.${encodeURIComponent(studySlug)}`))[0];
    return found ? caseStudyPage(found) : null;
  }

  const filmSlug = /^\/projects\/([^/]+)$/.exec(path)?.[1];
  if (filmSlug) {
    const found = (await fetchRows("ai_projects", `&slug=eq.${encodeURIComponent(filmSlug)}`))[0];
    return found ? filmPage(found) : null;
  }

  // Remaining pages (legal, portfolio, demo form...): nothing useful to index.
  return null;
}

/** Which visibility switch covers a public path. */
const switchFor = (path: string) =>
  path === "/audio-plugins" || path.startsWith("/products") ? "work"
  : path === "/services/web-dev" || path.startsWith("/work/") ? "web-dev"
  : path === "/services/ai-video" || path.startsWith("/projects/") ? "ai-video"
  : path === "/services/ai-dubbing" ? "ai-dubbing"
  : null;

export default async function handler(request: Request): Promise<Response> {
  const url = new URL(request.url);
  let path = (url.searchParams.get("p") || "/").replace(/\/+$/, "") || "/";
  if (!path.startsWith("/")) path = `/${path}`;

  // The app also uses ?page=<key> for most pages; map it to the clean path.
  const key = url.searchParams.get("page");
  if (key && KEY_TO_PATH[key]) path = KEY_TO_PATH[key];
  if (key === "admin" || path === "/admin") {
    return htmlResponse(htmlPage({ title: "Quantum Climb", description: ORG_DESCRIPTION, path: "/", heading: "Quantum Climb", body: "", noindex: true }));
  }

  // Product pages with their own route inside the app.
  if (path === "/products/q-fnb/demo") path = "/products/q-fnb";

  const visibility = await fetchVisibility();
  const section = switchFor(path);
  if (section && !visibility[section]) return notFound();

  const page = await resolve(path);
  return page ? htmlResponse(htmlPage({ ...page, hideWork: !visibility.work })) : notFound();
}
