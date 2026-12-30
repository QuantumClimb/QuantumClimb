/** Replaceable pictures on service pages. `file` is the built-in copy used until one is uploaded. */
export const PAGE_IMAGES = [
  { slot: "ai-video.hero", page: "AI Video", label: "Header (until a video is added)", file: "/images/aivideo/create%20the%20impossible.png" },
  { slot: "ai-dubbing.hero", page: "AI Dubbing", label: "Header (until a video is added)", file: "/images/Quantum%20Climb%20%20-Hero%20Visual.png" },
  { slot: "web-dev.hero", page: "Security, CMS & App Dev", label: "Header (until a video is added)", file: "/images/Build%20a%20Website%20CTA..png" },
] as const;

export type ImageSlot = (typeof PAGE_IMAGES)[number]["slot"];

export const DEFAULT_PAGE_IMAGES = Object.fromEntries(PAGE_IMAGES.map((image) => [image.slot, image.file])) as Record<ImageSlot, string>;
