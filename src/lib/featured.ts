import { extractYouTubeVideoId, type FeaturedItem } from "./supabase";

// Shown until the featured_items table exists / has published rows, so the home
// page never renders an empty hero. Mirrors the seed in the featured_items migration.
export const DEFAULT_FEATURED_ITEMS: FeaturedItem[] = [
  {
    id: "default-ai-video",
    eyebrow: "AI VIDEO",
    title: "MAHARAJA CITY",
    description: "An AI-made film from the Quantum Climb showcase. Watch it, then see what we can create for your brand.",
    image_url: null,
    video_url: "https://youtu.be/AMp2RwZVqPg",
    cta_label: "VIEW NOW",
    link_target: "ai-video",
    sort_order: 10,
    is_published: true,
    created_at: "",
    updated_at: "",
  },
  {
    id: "default-ai-dubbing",
    eyebrow: "AI DUBBING",
    title: "Avengers (English to Hindi)",
    description: "Earth\u2019s mightiest heroes, now speaking Hindi. Natural lip sync that keeps tone, timing and character. Let yourself be seen and heard globally.",
    image_url: null,
    video_url: "https://youtu.be/tzcutphf9gM",
    cta_label: "VIEW NOW",
    link_target: "ai-dubbing",
    sort_order: 20,
    is_published: true,
    created_at: "",
    updated_at: "",
  },
  {
    id: "default-web",
    eyebrow: "LATEST WEB PROJECT",
    title: "Alpha Executive Business Center",
    description: "Professionally managed workspace, presented with a fast, modern website built for enquiries and bookings.",
    image_url: "https://hsvizmguwuljmpgqszck.supabase.co/storage/v1/object/public/portfolio-images/b177327b-ad5e-47c1-8ec7-a5b96a04168a/1787219084388-alphaexecutive-cover.png",
    video_url: null,
    cta_label: "VIEW NOW",
    link_target: "web-dev",
    sort_order: 30,
    is_published: true,
    created_at: "",
    updated_at: "",
  },
];

/**
 * Image candidates for a slide, best first: an explicit image, else the YouTube
 * thumbnail (max-res, then the always-available high-quality one).
 */
export function getFeaturedImageCandidates(item: Pick<FeaturedItem, "image_url" | "video_url">): string[] {
  if (item.image_url) {
    return [item.image_url];
  }
  const id = item.video_url ? extractYouTubeVideoId(item.video_url) : null;
  return id
    ? [`https://img.youtube.com/vi/${id}/maxresdefault.jpg`, `https://img.youtube.com/vi/${id}/hqdefault.jpg`]
    : [];
}

// Internal page keys a featured item may link to (anything else is treated as a URL).
export const FEATURED_PAGE_KEYS = [
  "services",
  "ai-video",
  "ai-dubbing",
  "web-dev",
  "healthcare",
  "social-media",
  "products",
  "q-fnb",
  "q-transition",
  "audio-software",
  "portfolio",
  "contact",
] as const;

export function isInternalPageKey(target: string): boolean {
  return (FEATURED_PAGE_KEYS as readonly string[]).includes(target);
}
