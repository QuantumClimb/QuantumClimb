import { extractYouTubeVideoId, PRODUCT_CONTENT_TYPES, type FeaturedItem, type PortfolioItem, type SiteVideo } from "./supabase";

/** A resolved home-page slide: a featured pointer joined with the content it points to. */
export type FeaturedSlide = {
  key: string;
  badge: string;
  title: string;
  blurb: string;
  /** Image candidates, best first (custom slide image, item thumbnail, YouTube thumbnails). */
  images: string[];
  /** Video played in the banner; slides without one show their picture. */
  videoUrl?: string;
  ctaLabel: string;
  /** Page to open, plus query params that select the exact item there. */
  page: string;
  params?: Record<string, string>;
};

export type FeaturedSource =
  | { kind: "site_video"; video: SiteVideo }
  | { kind: "portfolio_item"; item: PortfolioItem };

export function youTubeThumbnails(url: string | null | undefined): string[] {
  const id = url ? extractYouTubeVideoId(url) : null;
  return id
    ? [`https://img.youtube.com/vi/${id}/maxresdefault.jpg`, `https://img.youtube.com/vi/${id}/hqdefault.jpg`]
    : [];
}

export function findFeaturedSource(
  featured: Pick<FeaturedItem, "item_type" | "item_id">,
  siteVideos: SiteVideo[],
  portfolioItems: PortfolioItem[],
): FeaturedSource | null {
  if (featured.item_type === "site_video") {
    const video = siteVideos.find((entry) => entry.id === featured.item_id);
    return video ? { kind: "site_video", video } : null;
  }
  const item = portfolioItems.find((entry) => entry.id === featured.item_id);
  return item ? { kind: "portfolio_item", item } : null;
}

export function getSourceBadge(source: FeaturedSource): string {
  if (source.kind === "site_video") {
    return source.video.section === "ai_video" ? "AI VIDEO" : source.video.section === "media_player" ? "AI DUBBING" : "VIDEO";
  }
  const type = source.item.content_type;
  if (type === "website") return "WEB PROJECT";
  if (type === "game") return "GAME";
  if (type === "plugin") return "PLUGIN";
  if (type === "app") return "APP";
  return "PORTFOLIO";
}

export function getSourceTitle(source: FeaturedSource): string {
  return (source.kind === "site_video" ? source.video.title : source.item.title) || "Untitled";
}

export function getSourceImages(source: FeaturedSource): string[] {
  if (source.kind === "site_video") {
    return [
      ...(source.video.thumbnail_url ? [source.video.thumbnail_url] : []),
      ...youTubeThumbnails(source.video.video_url),
    ];
  }
  return source.item.thumbnail_url ? [source.item.thumbnail_url] : [];
}

function getSourceTarget(source: FeaturedSource): Pick<FeaturedSlide, "page" | "params"> {
  if (source.kind === "site_video") {
    const page = source.video.section === "media_player" ? "ai-dubbing" : "ai-video";
    return { page, params: { video: source.video.id } };
  }
  if (source.item.content_type === "website") {
    return { page: "products", params: { project: source.item.id } };
  }
  if (PRODUCT_CONTENT_TYPES.includes(source.item.content_type)) {
    return { page: "products" };
  }
  return { page: "portfolio" };
}

/** Joins published featured pointers with their content, in home-page order. Orphans are skipped. */
export function resolveFeaturedSlides(
  featured: FeaturedItem[],
  siteVideos: SiteVideo[],
  portfolioItems: PortfolioItem[],
): FeaturedSlide[] {
  return featured
    .filter((entry) => entry.is_published)
    .sort((a, b) => a.sort_order - b.sort_order)
    .flatMap((entry) => {
      const source = findFeaturedSource(entry, siteVideos, portfolioItems);
      if (!source || (source.kind === "portfolio_item" && !source.item.is_published)) {
        return [];
      }
      return [{
        key: entry.id,
        badge: getSourceBadge(source),
        title: getSourceTitle(source),
        blurb: entry.blurb ?? "",
        videoUrl: source.kind === "site_video" ? source.video.video_url ?? undefined : undefined,
        images: [...(entry.image_url ? [entry.image_url] : []), ...getSourceImages(source)],
        ctaLabel: entry.cta_label || "VIEW NOW",
        ...getSourceTarget(source),
      }];
    });
}

// Shown when nothing is featured yet (or the data has not loaded), so the hero is never empty.
export const DEFAULT_FEATURED_SLIDES: FeaturedSlide[] = [
  {
    key: "default-ai-video",
    badge: "AI VIDEO",
    title: "MAHARAJA CITY",
    blurb: "An AI-made film from the Quantum Climb showcase.",
    images: [],
    videoUrl: "https://youtu.be/SsriMnaU4nE",
    ctaLabel: "VIEW NOW",
    page: "ai-video",
  },
  {
    key: "default-ai-dubbing",
    badge: "AI DUBBING",
    title: "Avengers (English to Hindi)",
    blurb: "Earth’s mightiest heroes, now speaking Hindi. Let yourself be seen and heard globally.",
    images: [],
    videoUrl: "https://youtu.be/tzcutphf9gM",
    ctaLabel: "VIEW NOW",
    page: "ai-dubbing",
  },
  {
    key: "default-web",
    badge: "WEB PROJECT",
    title: "Alpha Executive Business Center",
    blurb: "A fast, modern website for a professionally managed workspace.",
    images: [
      "https://hsvizmguwuljmpgqszck.supabase.co/storage/v1/object/public/portfolio-images/b177327b-ad5e-47c1-8ec7-a5b96a04168a/1787219084388-alphaexecutive-cover.png",
    ],
    ctaLabel: "VIEW NOW",
    page: "products",
  },
];

/** Reads a query param once (used by pages that open a specific item from a deep link). */
export function readQueryParam(name: string): string | null {
  if (globalThis.window === undefined) {
    return null;
  }
  return new URLSearchParams(globalThis.location.search).get(name);
}
