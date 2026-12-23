export type CaseStudy = {
  /** Database id (absent for unsaved case studies). */
  id?: string;
  sortOrder?: number;
  /** URL slug: /work/<slug> */
  slug: string;
  enabled: boolean;
  title: string;
  client: string;
  sector: string;
  tagline: string;
  year: string;
  /** Chips such as "CMS", "Database", "Security". */
  services: string[];
  heroImage?: string;
  /** Live site (https). A web project with the same address gets a "Read case study" button. */
  liveUrl: string;
  overview: string[];
  challenge: string[];
  solution: string[];
  /** What was built and how it is secured. */
  capabilities: { title: string; text: string }[];
  /** Headline numbers, e.g. { value: "3x", label: "faster publishing" }. */
  results: { value: string; label: string }[];
  stack: string[];
  gallery: string[];
  quote: string;
  quoteAuthor: string;
  quoteRole: string;
  seoDescription: string;
};

export function caseStudyPath(slug: string): string {
  return `/work/${slug}`;
}

/** Slug from the current /work/<slug> URL, or null when not on a case study path. */
export function getCaseStudySlugFromLocation(): string | null {
  if (globalThis.window === undefined) return null;
  const match = /^\/work\/([^/]+)\/?$/i.exec(globalThis.location.pathname);
  return match ? match[1].toLowerCase() : null;
}

export function getCaseStudy(slug: string | null | undefined, studies: CaseStudy[]): CaseStudy | undefined {
  return studies.find((study) => study.enabled && study.slug === slug);
}

const normaliseUrl = (url: string | null | undefined) =>
  (url ?? "").trim().toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");

/** The enabled case study (if any) for a website with this address. */
export function findCaseStudyForUrl(url: string | null | undefined, studies: CaseStudy[]): CaseStudy | undefined {
  const target = normaliseUrl(url);
  if (!target) return undefined;
  return studies.find((study) => study.enabled && normaliseUrl(study.liveUrl) === target);
}

/** Row shape of public.case_studies. */
export type CaseStudyRow = {
  id: string;
  slug: string;
  enabled: boolean;
  title: string;
  client: string;
  sector: string;
  tagline: string;
  year: string;
  services: string[];
  hero_image: string | null;
  live_url: string;
  overview: string[];
  challenge: string[];
  solution: string[];
  capabilities: { title: string; text: string }[];
  results: { value: string; label: string }[];
  stack: string[];
  gallery: string[];
  quote: string;
  quote_author: string;
  quote_role: string;
  seo_description: string;
  sort_order: number;
};

const asArray = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

export function caseStudyFromRow(row: CaseStudyRow): CaseStudy {
  return {
    id: row.id,
    sortOrder: row.sort_order,
    slug: row.slug,
    enabled: row.enabled,
    title: row.title,
    client: row.client ?? "",
    sector: row.sector ?? "",
    tagline: row.tagline ?? "",
    year: row.year ?? "",
    services: asArray<string>(row.services),
    heroImage: row.hero_image || undefined,
    liveUrl: row.live_url ?? "",
    overview: asArray<string>(row.overview),
    challenge: asArray<string>(row.challenge),
    solution: asArray<string>(row.solution),
    capabilities: asArray<{ title: string; text: string }>(row.capabilities),
    results: asArray<{ value: string; label: string }>(row.results),
    stack: asArray<string>(row.stack),
    gallery: asArray<string>(row.gallery),
    quote: row.quote ?? "",
    quoteAuthor: row.quote_author ?? "",
    quoteRole: row.quote_role ?? "",
    seoDescription: row.seo_description ?? "",
  };
}

export function caseStudyToRow(study: CaseStudy): Omit<CaseStudyRow, "id"> {
  return {
    slug: study.slug,
    enabled: study.enabled,
    title: study.title.trim(),
    client: study.client.trim(),
    sector: study.sector.trim(),
    tagline: study.tagline.trim(),
    year: study.year.trim(),
    services: study.services,
    hero_image: study.heroImage?.trim() || null,
    live_url: study.liveUrl.trim(),
    overview: study.overview,
    challenge: study.challenge,
    solution: study.solution,
    capabilities: study.capabilities,
    results: study.results,
    stack: study.stack,
    gallery: study.gallery,
    quote: study.quote.trim(),
    quote_author: study.quoteAuthor.trim(),
    quote_role: study.quoteRole.trim(),
    seo_description: study.seoDescription.trim(),
    sort_order: study.sortOrder ?? 0,
  };
}

export const EMPTY_CASE_STUDY: CaseStudy = {
  slug: "",
  enabled: false,
  title: "",
  client: "",
  sector: "",
  tagline: "",
  year: "",
  services: [],
  liveUrl: "",
  overview: [],
  challenge: [],
  solution: [],
  capabilities: [],
  results: [],
  stack: [],
  gallery: [],
  quote: "",
  quoteAuthor: "",
  quoteRole: "",
  seoDescription: "",
};
