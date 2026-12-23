export type ProductStatus = "available" | "beta" | "coming-soon";
export type PurchaseType = "none" | "paypal" | "contact";
/** Hand-built pages that a product can open instead of the generic /products/<slug> page. */
export type ProductDetailPage = "" | "q-fnb" | "audio-plugins" | "q-transition";

export type Product = {
  /** Database id (absent for built-in defaults and unsaved products). */
  id?: string;
  sortOrder?: number;
  slug: string;
  enabled: boolean;
  featured: boolean;
  name: string;
  category: string;
  badge: string;
  kicker: string;
  headline: string;
  tagline: string;
  /** Paragraphs for the product page. */
  description: string[];
  features: { title: string; text: string }[];
  tags: string[];
  facts: { label: string; value: string }[];
  image?: string;
  gallery: string[];
  status: ProductStatus;
  detailPage: ProductDetailPage;
  demoUrl: string;
  demoLabel: string;
  docsUrl: string;
  purchaseType: PurchaseType;
  paypalUrl: string;
  priceLabel: string;
  buyLabel: string;
  seoDescription: string;
};

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  available: "Available",
  beta: "Beta",
  "coming-soon": "Coming soon",
};

export const DETAIL_PAGE_OPTIONS: { value: ProductDetailPage; label: string }[] = [
  { value: "", label: "Standard product page (/products/<slug>)" },
  { value: "q-fnb", label: "Q F&B custom page" },
  { value: "audio-plugins", label: "Q Human custom page" },
  { value: "q-transition", label: "Q Transition custom page" },
];

/** Slugs that already have their own route and cannot be used by a standard product page. */
export const RESERVED_PRODUCT_SLUGS = ["q-fnb-demo", "demo"];

export function productPath(slug: string): string {
  return `/products/${slug}`;
}

/** Slug from the current /products/<slug> URL, or null when not on a product path. */
export function getProductSlugFromLocation(): string | null {
  if (globalThis.window === undefined) return null;
  const match = /^\/products\/([^/]+)\/?$/i.exec(globalThis.location.pathname);
  return match ? match[1].toLowerCase() : null;
}

export function getProduct(slug: string | null | undefined, products: Product[]): Product | undefined {
  return products.find((product) => product.enabled && product.slug === slug);
}

/** Only absolute http(s) URLs or site-relative paths are ever rendered as links. */
export function isSafeLink(url: string): boolean {
  return /^(https?:\/\/|\/(?!\/))/i.test(url.trim());
}

/** PayPal links must be https on paypal.com / paypal.me so a bad paste can never send buyers elsewhere. */
export function isPayPalUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.toLowerCase();
    return parsed.protocol === "https:" && (host === "paypal.me" || host === "www.paypal.me" || host === "paypal.com" || host.endsWith(".paypal.com"));
  } catch {
    return false;
  }
}

export function productPurchase(product: Product): { kind: "paypal"; url: string } | { kind: "contact" } | null {
  if (product.status === "coming-soon") return null;
  if (product.purchaseType === "paypal" && isPayPalUrl(product.paypalUrl)) return { kind: "paypal", url: product.paypalUrl.trim() };
  if (product.purchaseType === "contact") return { kind: "contact" };
  return null;
}

/** Row shape of public.products. */
export type ProductRow = {
  id: string;
  slug: string;
  enabled: boolean;
  featured: boolean;
  name: string;
  category: string;
  badge: string;
  kicker: string;
  headline: string;
  tagline: string;
  description: string[];
  features: { title: string; text: string }[];
  tags: string[];
  facts: { label: string; value: string }[];
  image: string | null;
  gallery: string[];
  status: ProductStatus;
  detail_page: ProductDetailPage;
  demo_url: string;
  demo_label: string;
  docs_url: string;
  purchase_type: PurchaseType;
  paypal_url: string;
  price_label: string;
  buy_label: string;
  seo_description: string;
  sort_order: number;
};

const asArray = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

export function productFromRow(row: ProductRow): Product {
  return {
    id: row.id,
    sortOrder: row.sort_order,
    slug: row.slug,
    enabled: row.enabled,
    featured: row.featured,
    name: row.name,
    category: row.category ?? "",
    badge: row.badge ?? "",
    kicker: row.kicker ?? "",
    headline: row.headline ?? "",
    tagline: row.tagline ?? "",
    description: asArray<string>(row.description),
    features: asArray<{ title: string; text: string }>(row.features),
    tags: asArray<string>(row.tags),
    facts: asArray<{ label: string; value: string }>(row.facts),
    image: row.image || undefined,
    gallery: asArray<string>(row.gallery),
    status: row.status ?? "available",
    detailPage: row.detail_page ?? "",
    demoUrl: row.demo_url ?? "",
    demoLabel: row.demo_label ?? "",
    docsUrl: row.docs_url ?? "",
    purchaseType: row.purchase_type ?? "none",
    paypalUrl: row.paypal_url ?? "",
    priceLabel: row.price_label ?? "",
    buyLabel: row.buy_label ?? "",
    seoDescription: row.seo_description ?? "",
  };
}

export function productToRow(product: Product): Omit<ProductRow, "id"> {
  return {
    slug: product.slug,
    enabled: product.enabled,
    featured: product.featured,
    name: product.name.trim(),
    category: product.category.trim(),
    badge: product.badge.trim(),
    kicker: product.kicker.trim(),
    headline: product.headline.trim(),
    tagline: product.tagline.trim(),
    description: product.description,
    features: product.features,
    tags: product.tags,
    facts: product.facts,
    image: product.image?.trim() || null,
    gallery: product.gallery,
    status: product.status,
    detail_page: product.detailPage,
    demo_url: product.demoUrl.trim(),
    demo_label: product.demoLabel.trim(),
    docs_url: product.docsUrl.trim(),
    purchase_type: product.purchaseType,
    paypal_url: product.paypalUrl.trim(),
    price_label: product.priceLabel.trim(),
    buy_label: product.buyLabel.trim(),
    seo_description: product.seoDescription.trim(),
    sort_order: product.sortOrder ?? 0,
  };
}

export const EMPTY_PRODUCT: Product = {
  slug: "",
  enabled: false,
  featured: false,
  name: "",
  category: "",
  badge: "",
  kicker: "",
  headline: "",
  tagline: "",
  description: [],
  features: [],
  tags: [],
  facts: [],
  gallery: [],
  status: "available",
  detailPage: "",
  demoUrl: "",
  demoLabel: "",
  docsUrl: "",
  purchaseType: "none",
  paypalUrl: "",
  priceLabel: "",
  buyLabel: "",
  seoDescription: "",
};

const base = EMPTY_PRODUCT;

/** Built-in copy, used only when the database is not configured or cannot be read. */
export const DEFAULT_PRODUCTS: Product[] = [
  {
    ...base,
    sortOrder: 10,
    slug: "q-fnb",
    enabled: true,
    featured: true,
    name: "Q F&B",
    category: "Hospitality",
    badge: "FEATURED PRODUCT",
    kicker: "RESTAURANT OPERATIONS & GUEST GROWTH PLATFORM",
    headline: "Manage the floor. Know the guest. Grow the business.",
    tagline: "Reservations, guest relationships, offers and business insights brought together in one connected hospitality platform.",
    features: [
      { title: "MANAGE", text: "Tables & Reservations" },
      { title: "KNOW", text: "Guest Relationships" },
      { title: "GROW", text: "Offers & Retention" },
      { title: "SELL", text: "Direct Digital Orders" },
    ],
    image: "/images/q-fnb/1restaurant_host_station_dashboard.png",
    detailPage: "q-fnb",
    demoUrl: "/products/q-fnb/demo",
    demoLabel: "Request a demo",
    purchaseType: "contact",
  },
  {
    ...base,
    sortOrder: 20,
    slug: "q-human",
    enabled: true,
    name: "Q Human",
    category: "Audio technology",
    kicker: "VOCAL HUMANIZATION ENVIRONMENT",
    headline: "Make the voice feel human.",
    tagline: "A Windows VST3 vocal humanization environment designed for AI dubbing, localization, narration and heavily processed vocal production.",
    tags: ["VST3 AUDIO PLUGIN", "WINDOWS 64-BIT"],
    image: "/images/Audio plugins/qhuman_cover4.png",
    detailPage: "audio-plugins",
  },
  {
    ...base,
    sortOrder: 30,
    slug: "q-transition",
    enabled: true,
    featured: true,
    name: "Q Transition",
    category: "Audio technology",
    badge: "NEW RELEASE",
    kicker: "INTELLIGENT TRANSITION TECHNOLOGY",
    headline: "The smarter way to keep music moving.",
    tagline: "A smart desktop music player with intelligent track analysis and Smart Auto Cruise — built for DJs, events, venues and music lovers who want seamless continuous playback.",
    features: ["DUAL DECK PLAYBACK", "WAVEFORM DISPLAY", "BPM ANALYSIS", "SMART AUTO CRUISE", "PLAYLIST & BROWSER", "VERSION 0.1"].map((title) => ({ title, text: "" })),
    tags: ["SMART MUSIC PLAYER", "WINDOWS STANDALONE"],
    image: "/images/q-transition/1.png",
    detailPage: "q-transition",
  },
];
