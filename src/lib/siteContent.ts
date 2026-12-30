import { createContext, useContext } from "react";
import { SERVICES, type ServiceId } from "./services";
import { DEFAULT_PAGE_IMAGES, type ImageSlot } from "./pageImages";

/** Editable front page content, stored in the `site_content` table (one row per section). */

export type ServiceCard = { title: string; description: string; image: string };

export type Office = { heading: string; company: string; registration: string; address: string[]; phone: string };

export type PageHero = { title: string; accent: string; text: string };

export type CrewMember = { name: string; role: string; photo: string };
export type Award = { title: string; detail: string; image: string };
export type AboutContent = { title: string; intro: string; experience: string; crew: CrewMember[]; awards: Award[] };

export type SiteContent = {
  about: AboutContent;
  "page.heroes": Record<ServiceId, PageHero>;
  "home.services": { eyebrow: string; title: string; cards: Record<ServiceId, ServiceCard> };
  "home.cta": { eyebrow: string; title: string; accent: string; text: string; button: string };
  footer: { tagline: string; offices: Office[] };
  "page.images": Record<ImageSlot, string>;
  /** Phone-only picture per home page slide, keyed by slide key. */
  "home.mobileBanners": Record<string, string>;
  /** YouTube link per service page; empty means no video. */
  "page.videos": Record<ServiceId, string>;
};

export type ContentKey = keyof SiteContent;

/** Shown until the database answers, and for any section that has never been saved. */
export const DEFAULT_CONTENT: SiteContent = {
  "page.heroes": {
    "ai-video": {
      title: "What do you want to",
      accent: "create?",
      text: "Bring us an idea, campaign, product, song or story. Quantum Climb transforms it into cinematic visual content through creative direction, generative production and professional post-production.",
    },
    "ai-dubbing": {
      title: "Unlock",
      accent: "the world.",
      text: "High-quality AI dubbing, voice cloning, lip-sync and multilingual adaptation for global media.",
    },
    "web-dev": {
      title: "You built your site.",
      accent: "But is it safe?",
      text: "Building a website is the easy part now. Is it compliant? Are your visitors' details protected? We check it, fix it, add the database and sign-in providers, give you a CMS to run it and develop the app to go with it.",
    },
  },
  about: {
    title: "About us",
    intro: "Quantum Climb produces AI video and AI dubbing, and provides security, CMS and app development. We work from India and Malaysia.",
    experience: "",
    crew: [],
    awards: [],
  },
  "page.images": DEFAULT_PAGE_IMAGES,
  "home.mobileBanners": {},
  "page.videos": { "ai-video": "", "ai-dubbing": "", "web-dev": "" },
  "home.services": {
    eyebrow: "SERVICES",
    title: "What we do.",
    cards: Object.fromEntries(SERVICES.map((s) => [s.id, { title: s.title, description: s.description, image: "" }])) as Record<ServiceId, ServiceCard>,
  },
  "home.cta": {
    eyebrow: "HAVE A PROJECT IN MIND?",
    title: "Let's",
    accent: "build it.",
    text: "Tell us what you want made, or send us the site you want secured.",
    button: "START A PROJECT",
  },
  footer: {
    tagline: "AI video, AI dubbing, and security, CMS and app development.",
    offices: [
      { heading: "India Office", company: "", registration: "", address: ["DLF Garden City"], phone: "+91 98840 50857" },
      {
        heading: "Malaysia Office",
        company: "RHYTHM HARMONY EMPIRE",
        registration: "REG NO. 202603217521 (AS0520165-V)",
        address: ["A-3-10, Koi Kinrara Suites,", "Jalan Pippit, Puchong Jaya,", "47100 Puchong, Selangor"],
        phone: "+60 11-6424 2145",
      },
    ],
  },
};

/** Lays saved rows over the defaults, so a missing field never blanks the page. */
export function toSiteContent(rows: { key: string; value: unknown }[]): SiteContent {
  const saved = Object.fromEntries(rows.map((row) => [row.key, row.value])) as Partial<SiteContent>;
  const defaults = DEFAULT_CONTENT["home.services"];
  const cards = Object.fromEntries(
    SERVICES.map((s) => [s.id, { ...defaults.cards[s.id], ...saved["home.services"]?.cards?.[s.id] }]),
  ) as Record<ServiceId, ServiceCard>;
  const heroes = Object.fromEntries(
    SERVICES.map((s) => [s.id, { ...DEFAULT_CONTENT["page.heroes"][s.id], ...saved["page.heroes"]?.[s.id] }]),
  ) as Record<ServiceId, PageHero>;
  return {
    about: { ...DEFAULT_CONTENT.about, ...saved.about },
    "page.heroes": heroes,
    "home.services": { ...defaults, ...saved["home.services"], cards },
    "home.cta": { ...DEFAULT_CONTENT["home.cta"], ...saved["home.cta"] },
    footer: { ...DEFAULT_CONTENT.footer, ...saved.footer },
    "page.images": { ...DEFAULT_PAGE_IMAGES, ...saved["page.images"] },
    "home.mobileBanners": { ...saved["home.mobileBanners"] },
    "page.videos": { ...DEFAULT_CONTENT["page.videos"], ...saved["page.videos"] },
  };
}

const STORAGE_KEY = "qc-content";

export function readCachedContent(): SiteContent | null {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return null;
    return toSiteContent(Object.entries(JSON.parse(raw)).map(([key, value]) => ({ key, value })));
  } catch {
    return null;
  }
}

export function cacheContent(value: SiteContent) {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Private browsing: the defaults are used until the database answers.
  }
}

type SiteContentContextValue = {
  content: SiteContent;
  /** Admin only. Resolves with a message to show. */
  saveContent: <K extends ContentKey>(key: K, value: SiteContent[K]) => Promise<string>;
};

export const SiteContentContext = createContext<SiteContentContextValue>({
  content: DEFAULT_CONTENT,
  saveContent: async () => "",
});

export const useSiteContent = () => useContext(SiteContentContext);
