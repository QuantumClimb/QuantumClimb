/** Replaceable pictures on service pages. `file` is the built-in copy used until one is uploaded. */
export const PAGE_IMAGES = [
  { slot: "ai-video.hero", page: "AI Video", label: "Header (until a video is added), “I have an idea” card", file: "/images/aivideo/create%20the%20impossible.png" },
  { slot: "ai-video.commercial", page: "AI Video", label: "Commercial / advertising", file: "/images/aivideo/product%20commercial.png" },
  { slot: "ai-video.brand-film", page: "AI Video", label: "Brand film / corporate", file: "/images/aivideo/brand%20film.png" },
  { slot: "ai-video.music-video", page: "AI Video", label: "Music video / entertainment", file: "/images/aivideo/music%20video.png" },
  { slot: "ai-video.product-film", page: "AI Video", label: "Product film card", file: "/images/aivideo/cinematoc%20product.png" },
  { slot: "ai-video.fashion", page: "AI Video", label: "Fashion / lifestyle", file: "/images/aivideo/fashion%20show_lifestyle.png" },
  { slot: "ai-video.campaign", page: "AI Video", label: "Global campaigns (card and panel)", file: "/images/aivideo/global%20campaign.png" },
  { slot: "ai-video.cinema", page: "AI Video", label: "Generative cinema (card and panel)", file: "/images/aivideo/generative%20cinema.png" },
  { slot: "ai-video.automotive", page: "AI Video", label: "Automotive", file: "/images/aivideo/automative%20%20film.png" },
  { slot: "ai-video.post", page: "AI Video", label: "Post-production panels", file: "/images/aivideo/post%20production.png" },
  { slot: "ai-video.cta", page: "AI Video", label: "Bottom call-to-action background", file: "/images/aivideo/final%20cta.png" },
  { slot: "ai-dubbing.hero", page: "AI Dubbing", label: "Header (until a video is added)", file: "/images/Quantum%20Climb%20%20-Hero%20Visual.png" },
  { slot: "web-dev.hero", page: "Security, CMS & App Dev", label: "Header (until a video is added)", file: "/images/Build%20a%20Website%20CTA..png" },
  { slot: "web-dev.capabilities", page: "Security, CMS & App Dev", label: "Capabilities panel", file: "/images/webdev/what%20we%20build.png" },
  { slot: "web-dev.philosophy", page: "Security, CMS & App Dev", label: "“The part you can't see” panel", file: "/images/webdev/not%20just%20a%20website.png" },
  { slot: "web-dev.cta", page: "Security, CMS & App Dev", label: "Bottom call-to-action background", file: "/images/webdev/lets%20build%20it.png" },
] as const;

export type ImageSlot = (typeof PAGE_IMAGES)[number]["slot"];

export const DEFAULT_PAGE_IMAGES = Object.fromEntries(PAGE_IMAGES.map((image) => [image.slot, image.file])) as Record<ImageSlot, string>;
