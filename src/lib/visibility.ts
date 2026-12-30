import { createContext, useContext } from "react";

/** Parts of the site an admin can switch off. Stored in the `site_visibility` table. */
export const VISIBILITY_ITEMS = [
  { key: "work", label: "Our Work", note: "Your websites and apps, including the Q product pages and the portfolio.", preview: "/?page=products" },
  { key: "ai-video", label: "AI Video", note: "The service page and film project pages.", preview: "/services/ai-video" },
  { key: "ai-dubbing", label: "AI Dubbing & Localization", note: "The service page.", preview: "/services/ai-dubbing" },
  { key: "web-dev", label: "Security, CMS & App Dev", note: "The service page and case studies.", preview: "/services/web-dev" },
] as const;

export type VisibilityKey = (typeof VISIBILITY_ITEMS)[number]["key"];
export type Visibility = Record<VisibilityKey, boolean>;

/** Used until the database answers, or if the table does not exist. Keep in step with api/_lib.ts. */
export const DEFAULT_VISIBILITY: Visibility = { work: false, "web-dev": true, "ai-video": true, "ai-dubbing": true };

/** Which switch controls each page of the app. Pages not listed are always shown. */
const PAGE_KEYS: Record<string, VisibilityKey> = {
  products: "work", product: "work", portfolio: "work", "q-fnb": "work", "q-fnb-demo": "work", "q-transition": "work", "audio-plugins": "work",
  "web-dev": "web-dev", "case-study": "web-dev",
  "ai-video": "ai-video", "ai-project": "ai-video", playypals: "ai-video",
  "ai-dubbing": "ai-dubbing",
};

export const pageVisibilityKey = (page: string): VisibilityKey | undefined => PAGE_KEYS[page];

export function toVisibility(rows: { key: string; visible: boolean }[]): Visibility {
  const result = { ...DEFAULT_VISIBILITY };
  for (const row of rows) if (row.key in result) result[row.key as VisibilityKey] = row.visible;
  return result;
}

// The last known settings are kept in the browser so links do not flicker on the next visit.
const STORAGE_KEY = "qc-visibility";

export function readCachedVisibility(): Visibility | null {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_VISIBILITY, ...JSON.parse(raw) } : null;
  } catch {
    return null;
  }
}

export function cacheVisibility(value: Visibility) {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Private browsing: the defaults are used until the database answers.
  }
}

type VisibilityContextValue = {
  visibility: Visibility;
  /** Admin only. Resolves with a message to show. */
  setVisible: (key: VisibilityKey, visible: boolean) => Promise<string>;
};

export const VisibilityContext = createContext<VisibilityContextValue>({
  visibility: DEFAULT_VISIBILITY,
  setVisible: async () => "",
});

export const useVisibility = () => useContext(VisibilityContext);
