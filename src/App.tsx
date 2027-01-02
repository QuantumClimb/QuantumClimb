import { useEffect, useState } from "react";
import * as tus from "tus-js-client";
import type { Session } from "@supabase/supabase-js";
import { AppShell } from "./components/AppShell";
import {
  getBucketForContentType,
  hasSupabaseEnv,
  sanitizeFileName,
  supabase,
  type FeaturedItem,
  type PortfolioItem,
  type SiteVideo,
} from "./lib/supabase";
import type { EditableFeaturedItem, EditablePortfolioItem, EditableSiteVideo } from "./sections/AdminSections";
import type { InquirySubmissionData } from "./pages/ContactPage";
import type { QFnBDemoSubmissionData } from "./pages/QFnBDemoPage";
import {
  aiProjectFromRow,
  aiProjectPath,
  aiProjectToRow,
  DEFAULT_AI_PROJECTS,
  getAIProject,
  getAIProjectSlugFromLocation,
  type AIProject,
  type AIProjectRow,
} from "./lib/aiProjects";
import {
  DEFAULT_PRODUCTS,
  getProduct,
  getProductSlugFromLocation,
  isPayPalUrl,
  isSafeLink,
  productFromRow,
  productPath,
  productToRow,
  RESERVED_PRODUCT_SLUGS,
  type Product,
  type ProductRow,
} from "./lib/products";
import {
  caseStudyFromRow,
  caseStudyPath,
  caseStudyToRow,
  getCaseStudy,
  getCaseStudySlugFromLocation,
  type CaseStudy,
  type CaseStudyRow,
} from "./lib/caseStudies";
import {
  cacheVisibility, pageVisibilityKey, readCachedVisibility, toVisibility, DEFAULT_VISIBILITY, VisibilityContext,
  type Visibility, type VisibilityKey,
} from "./lib/visibility";
import {
  cacheContent, readCachedContent, DEFAULT_CONTENT, SiteContentContext, toSiteContent,
  type ContentKey, type SiteContent,
} from "./lib/siteContent";
import { toWebp } from "./lib/toWebp";

type PageView = "home" | "about" | "ai-dubbing" | "ai-video" | "ai-project" | "product" | "case-study" | "web-dev" | "audio-plugins" | "products" | "q-fnb" | "q-fnb-demo" | "q-transition" | "portfolio" | "admin" | "privacy" | "terms" | "cookies" | "contact";

// Pages served on a clean public URL. Every other page keeps ?page= navigation.
const CLEAN_PATHS: Partial<Record<PageView, string>> = {
  about: "/about",
  contact: "/contact",
  "ai-video": "/services/ai-video",
  "ai-dubbing": "/services/ai-dubbing",
  "web-dev": "/services/web-dev",
};

function getCurrentPage(): PageView {
  if (globalThis.window === undefined) {
    return "home";
  }

  const page = new URLSearchParams(globalThis.location.search).get("page");
  if (["about", "ai-dubbing", "ai-video", "web-dev", "audio-plugins", "products", "q-fnb", "q-fnb-demo", "q-transition", "portfolio", "admin", "privacy", "terms", "cookies", "contact"].includes(page ?? "")) {
    return page as PageView;
  }

  // Unlisted AI film project pages: /projects/<slug>. The page itself checks the slug against the
  // loaded projects and falls back to the AI Video page when it is unknown or disabled.
  if (getAIProjectSlugFromLocation()) {
    return "ai-project";
  }

  const pathname = globalThis.location.pathname.replace(/^\/+|\/+$/g, "").toLowerCase();
  if (["about", "ai-dubbing", "ai-video", "web-dev", "audio-plugins", "products", "q-fnb", "q-fnb-demo", "q-transition", "portfolio", "admin", "privacy", "terms", "cookies", "contact"].includes(pathname)) {
    return pathname as PageView;
  }

  if (pathname === "services/ai-dubbing") {
    return "ai-dubbing";
  }

  if (pathname === "services/ai-video") {
    return "ai-video";
  }

  if (pathname === "services/web-dev" || pathname === "services/web-development") {
    return "web-dev";
  }

  if (pathname === "products/q-fnb/demo" || pathname === "q-fnb/demo" || pathname === "products/q-fnb-demo") {
    return "q-fnb-demo";
  }

  if (pathname === "products/q-fnb") {
    return "q-fnb";
  }

  if (pathname === "products/q-transition" || pathname === "q-transition") {
    return "q-transition";
  }

  // Case studies: /work/<slug>. The page checks the slug against the loaded case studies.
  if (getCaseStudySlugFromLocation()) {
    return "case-study";
  }

  // Standard product pages: /products/<slug>. The page checks the slug against the loaded products.
  if (getProductSlugFromLocation()) {
    return "product";
  }

  return "home";
}

const SERVICES_ANCHOR = "what-can-we-build";

/** Scrolls to a section once it exists: pages and their data can take a moment to appear. */
function scrollToAnchor(id: string, attempts = 30) {
  globalThis.setTimeout(() => {
    const element = globalThis.document.getElementById(id);
    if (element) element.scrollIntoView({ behavior: "smooth" });
    else if (attempts > 0) scrollToAnchor(id, attempts - 1);
  }, 100);
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-+|-+$/g, "")
    .slice(0, 80);
}

const uploadSizeLimits = {
  image: 50 * 1024 * 1024,
  music: 150 * 1024 * 1024,
  video: 500 * 1024 * 1024,
} as const;

const resumableUploadThreshold = 6 * 1024 * 1024;
const resumableChunkSize = 6 * 1024 * 1024;

function formatUploadLimit(bytes: number) {
  return `${Math.round(bytes / (1024 * 1024))} MB`;
}

function getStorageResumableEndpoint(projectUrl: string) {
  const projectRef = new URL(projectUrl).hostname.split(".")[0];
  return `https://${projectRef}.storage.supabase.co/storage/v1/upload/resumable`;
}

export default function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState<PageView>(getCurrentPage);
  // Services to pre-select when a page opens Start a Project (from pages that pass a preset).
  const [contactPresetServices, setContactPresetServices] = useState<string[]>([]);
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [siteVideos, setSiteVideos] = useState<SiteVideo[]>([]);
  const [featuredItems, setFeaturedItems] = useState<FeaturedItem[]>([]);
  // null = still loading. Without Supabase the built-in defaults are used straight away.
  const [caseStudies, setCaseStudies] = useState<CaseStudy[] | null>(hasSupabaseEnv ? null : []);
  const [products, setProducts] = useState<Product[] | null>(hasSupabaseEnv ? null : DEFAULT_PRODUCTS);
  const [aiProjects, setAIProjects] = useState<AIProject[] | null>(hasSupabaseEnv ? null : DEFAULT_AI_PROJECTS);
  const [isPortfolioLoading, setIsPortfolioLoading] = useState(false);
  const [visibility, setVisibility] = useState<Visibility>(() => readCachedVisibility() ?? DEFAULT_VISIBILITY);
  const [isVisibilityLoaded, setIsVisibilityLoaded] = useState(!hasSupabaseEnv);

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from("site_visibility")
      .select("key, visible")
      .then(({ data, error }) => {
        // A missing table or a network error leaves the cached or default settings in place.
        if (!error && data) {
          const next = toVisibility(data);
          setVisibility(next);
          cacheVisibility(next);
        }
        setIsVisibilityLoaded(true);
      });
  }, []);

  const setVisible = async (key: VisibilityKey, visible: boolean) => {
    if (!supabase) throw new Error("Supabase is not configured.");
    const { error } = await supabase.from("site_visibility").upsert({ key, visible, updated_at: new Date().toISOString() });
    if (error) throw new Error(`Could not save: ${error.message}`);
    const next = { ...visibility, [key]: visible };
    setVisibility(next);
    cacheVisibility(next);
    return "Saved.";
  };

  const [content, setContent] = useState<SiteContent>(() => readCachedContent() ?? DEFAULT_CONTENT);

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from("site_content")
      .select("key, value")
      .then(({ data, error }) => {
        // A missing table or a network error leaves the cached or default text in place.
        if (error || !data) return;
        const next = toSiteContent(data);
        setContent(next);
        cacheContent(next);
      });
  }, []);

  const saveContent = async <K extends ContentKey>(key: K, value: SiteContent[K]) => {
    if (!supabase) throw new Error("Supabase is not configured.");
    const { error } = await supabase.from("site_content").upsert({ key, value, updated_at: new Date().toISOString() });
    if (error) throw new Error(`Could not save: ${error.message}`);
    const next = { ...content, [key]: value };
    setContent(next);
    cacheContent(next);
    return "Saved.";
  };

  // Visitors who open a hidden page see the home page. Admins can preview it.
  const pageKey = pageVisibilityKey(currentPage);
  const isPageHidden = Boolean(pageKey && !visibility[pageKey]);
  const shownPage: PageView = isPageHidden && !isAdmin ? "home" : currentPage;

  useEffect(() => {
    const { hash, search } = globalThis.location;
    if (hash === `#${SERVICES_ANCHOR}` || new URLSearchParams(search).get("page") === "services") scrollToAnchor(SERVICES_ANCHOR);
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(globalThis.scrollY > 50);
    const handleLocationChange = () => setCurrentPage(getCurrentPage());

    globalThis.addEventListener("scroll", handleScroll);
    globalThis.addEventListener("popstate", handleLocationChange);

    return () => {
      globalThis.removeEventListener("scroll", handleScroll);
      globalThis.removeEventListener("popstate", handleLocationChange);
    };
  }, []);

  useEffect(() => {
    if (globalThis.document === undefined) return;

    let title = "Quantum Climb | AI Video, AI Dubbing & App Security";
    let description = "AI video production, AI dubbing and localization, and security, CMS and app development. Award-winning AI animation. India and Malaysia.";
    // The one address search engines should list for this page, whichever way it was reached.
    // Item pages start from the address bar: their data may not have loaded yet.
    const fixedPaths: Partial<Record<PageView, string>> = {
      ...CLEAN_PATHS,
      home: "/",
      products: "/products",
      "audio-plugins": "/audio-plugins",
      "q-fnb": "/products/q-fnb",
      "q-fnb-demo": "/products/q-fnb",
      "q-transition": "/products/q-transition",
      "ai-project": globalThis.location.pathname,
      "case-study": globalThis.location.pathname,
      product: globalThis.location.pathname,
    };
    let path = fixedPaths[shownPage] ?? `/?page=${shownPage}`;

    if (shownPage === "about") {
      title = "About Us | Quantum Climb";
      description = "Who Quantum Climb is: experience, crew and awards.";
    } else if (shownPage === "contact") {
      title = "Contact | Quantum Climb";
      description = "Tell us about your project. Quantum Climb will get back to you.";
    } else if (shownPage === "products") {
      title = "Quantum Climb Products | Creative Technology & Digital Products";
      description = "Explore proprietary Quantum Climb products spanning hospitality technology, AI audio and creative digital systems.";
    } else if (shownPage === "case-study") {
      const study = getCaseStudy(getCaseStudySlugFromLocation(), caseStudies ?? []);
      if (study) {
        path = caseStudyPath(study.slug);
        title = `${study.title} | Case Study | Quantum Climb`;
        description = study.seoDescription || study.tagline || description;
      }
    } else if (shownPage === "product") {
      const product = getProduct(getProductSlugFromLocation(), products ?? []);
      if (product) {
        path = productPath(product.slug);
        title = `${product.name} | Quantum Climb Products`;
        description = product.seoDescription || product.tagline || description;
      }
    } else if (shownPage === "q-fnb") {
      title = "Q F&B | Restaurant Operations & Guest Growth by Quantum Climb";
      description = "Q F&B brings restaurant reservations, guest relationships, offers and business insights into one connected hospitality platform.";
    } else if (shownPage === "q-fnb-demo") {
      title = "Q F&B Private Demo Request | Quantum Climb";
      description = "Request a private demonstration of Q F&B tailored around your restaurant, lounge, bar, or hospitality group.";
    } else if (shownPage === "ai-dubbing") {
      title = "AI Dubbing & Voice Localization | Quantum Climb";
      description = "Multilingual dubbing, voice localization and audio post-production for global content.";
    } else if (shownPage === "ai-video") {
      title = "AI Video Production | Quantum Climb";
      description = "AI-powered video production, branded content, campaigns and visual experiences.";
    } else if (shownPage === "ai-project") {
      const project = getAIProject(getAIProjectSlugFromLocation(), aiProjects ?? []);
      if (project) {
        path = aiProjectPath(project.slug);
        title = `${project.title} | Quantum Climb`;
        description = project.seoDescription || project.tagline || description;
      }
    } else if (shownPage === "web-dev") {
      title = "Website Security, CMS & App Development | Quantum Climb";
      description = "Security and content management for websites and apps you have already built: security reviews, database and sign-in setup, compliance readiness, admin dashboards and app development.";
    } else if (shownPage === "audio-plugins") {
      title = "Q HUMAN - Vocal Humanization VST3 | Quantum Climb";
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute("content", description);
    }
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = `https://www.quantum-climb.com${path}`;
    document.querySelector('meta[name="robots"]')?.setAttribute("content", shownPage === "admin" ? "noindex, nofollow" : "index, follow");
  }, [shownPage, aiProjects, products, caseStudies, globalThis.location?.pathname]);

  const refreshPortfolioItems = async (activeSession: Session | null = session) => {
    if (!supabase) {
      setPortfolioItems([]);
      setIsAdmin(false);
      return;
    }

    setIsPortfolioLoading(true);

    try {
      let admin = false;

      if (activeSession?.user) {
        const { data } = await supabase
          .from("admin_users")
          .select("user_id")
          .eq("user_id", activeSession.user.id)
          .maybeSingle();

        admin = Boolean(data);
      }

      setIsAdmin(admin);

      let query = supabase
        .from("portfolio_items")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (!admin) {
        query = query.eq("is_published", true);
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }

      setPortfolioItems((data ?? []) as PortfolioItem[]);
    } catch (error) {
      console.error("Unable to load portfolio items", error);
      setPortfolioItems([]);
      setIsAdmin(false);
    } finally {
      setIsPortfolioLoading(false);
    }
  };

  const refreshFeaturedItems = async () => {
    if (!supabase) {
      setFeaturedItems([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("featured_items")
        .select("*")
        .order("sort_order", { ascending: true });

      if (error) {
        throw error;
      }

      setFeaturedItems((data ?? []) as FeaturedItem[]);
    } catch (error) {
      // Table may not exist yet; the home page falls back to built-in defaults.
      console.error("Unable to load featured items", error);
      setFeaturedItems([]);
    }
  };

  const refreshCaseStudies = async () => {
    if (!supabase) {
      setCaseStudies([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("case_studies")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

      if (error) {
        throw error;
      }

      setCaseStudies(((data ?? []) as CaseStudyRow[]).map(caseStudyFromRow));
    } catch (error) {
      // Table may not exist yet; there are simply no case studies to show.
      console.error("Unable to load case studies", error);
      setCaseStudies([]);
    }
  };

  const refreshProducts = async () => {
    if (!supabase) {
      setProducts(DEFAULT_PRODUCTS);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

      if (error) {
        throw error;
      }

      setProducts(((data ?? []) as ProductRow[]).map(productFromRow));
    } catch (error) {
      // Table may not exist yet; fall back to the built-in catalogue so the page keeps working.
      console.error("Unable to load products", error);
      setProducts(DEFAULT_PRODUCTS);
    }
  };

  const refreshAIProjects = async () => {
    if (!supabase) {
      setAIProjects(DEFAULT_AI_PROJECTS);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("ai_projects")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

      if (error) {
        throw error;
      }

      setAIProjects(((data ?? []) as AIProjectRow[]).map(aiProjectFromRow));
    } catch (error) {
      // Table may not exist yet; fall back to the built-in copy so the pages keep working.
      console.error("Unable to load AI projects", error);
      setAIProjects(DEFAULT_AI_PROJECTS);
    }
  };

  const refreshSiteVideos = async () => {
    if (!supabase) {
      setSiteVideos([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("site_videos")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("section");

      if (error) {
        throw error;
      }

      setSiteVideos((data ?? []) as SiteVideo[]);
    } catch (error) {
      console.error("Unable to load site videos", error);
      setSiteVideos([]);
    }
  };

  useEffect(() => {
    if (!supabase) {
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      void refreshPortfolioItems(data.session);
      void refreshSiteVideos();
      void refreshFeaturedItems();
      void refreshAIProjects();
      void refreshProducts();
      void refreshCaseStudies();
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      void refreshPortfolioItems(nextSession);
      void refreshSiteVideos();
      void refreshFeaturedItems();
      void refreshAIProjects();
      void refreshProducts();
      void refreshCaseStudies();
    });

    return () => subscription.unsubscribe();
  }, []);

  const openContactModal = () => setIsContactModalOpen(true);
  const closeContactModal = () => setIsContactModalOpen(false);

  const navigateToPage = (page: PageView, params?: Record<string, string>) => {
    setContactPresetServices([]);
    const url = new URL(globalThis.location.href);

    // Item-selection params (?video=, ?project=) only apply to the page they were set for.
    url.searchParams.delete("video");
    url.searchParams.delete("project");
    for (const [key, value] of Object.entries(params ?? {})) {
      if (key === "slug") continue;
      url.searchParams.set(key, value);
    }

    // AI film project pages live at /projects/<slug>; the slug arrives as a param.
    if (page === "ai-project" && params?.slug && getAIProject(params.slug, aiProjects ?? [])) {
      url.pathname = aiProjectPath(params.slug);
      url.searchParams.delete("page");
      url.searchParams.delete("slug");
      url.hash = "";
      globalThis.history.pushState({}, "", url);
      setCurrentPage(page);
      globalThis.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // Case studies live at /work/<slug>.
    if (page === "case-study" && params?.slug && getCaseStudy(params.slug, caseStudies ?? [])) {
      url.pathname = caseStudyPath(params.slug);
      url.searchParams.delete("page");
      url.searchParams.delete("slug");
      url.hash = "";
      globalThis.history.pushState({}, "", url);
      setCurrentPage(page);
      globalThis.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // Standard product pages live at /products/<slug>.
    if (page === "product" && params?.slug && getProduct(params.slug, products ?? [])) {
      url.pathname = productPath(params.slug);
      url.searchParams.delete("page");
      url.searchParams.delete("slug");
      url.hash = "";
      globalThis.history.pushState({}, "", url);
      setCurrentPage(page);
      globalThis.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // Pages in CLEAN_PATHS use their clean path; every other page keeps the
    // existing ?page= navigation. Reset a clean path when leaving it so a
    // reload resolves to the page actually being shown.
    const cleanPath = CLEAN_PATHS[page];
    if (cleanPath) {
      url.pathname = cleanPath;
      url.searchParams.delete("page");
      url.hash = "";
      globalThis.history.pushState({}, "", url);
      setCurrentPage(page);
      globalThis.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (Object.values(CLEAN_PATHS).includes(url.pathname.replace(/\/+$/, "").toLowerCase()) || url.pathname.toLowerCase().startsWith("/projects/") || url.pathname.toLowerCase().startsWith("/products/") || url.pathname.toLowerCase().startsWith("/work/")) {
      url.pathname = "/";
    }

    if (page === "home") {
      url.searchParams.delete("page");
      url.hash = "";
    } else {
      url.searchParams.set("page", page);
    }

    globalThis.history.pushState({}, "", url);
    setCurrentPage(page);
    globalThis.scrollTo({ top: 0, behavior: "smooth" });
  };

  const signIn = async (email: string, password: string) => {
    if (!supabase) {
      throw new Error("Supabase is not configured yet.");
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      throw new Error(error.message);
    }

    const signedInUserId = data.user?.id;
    if (!signedInUserId) {
      throw new Error("Sign-in completed but no user session was returned.");
    }

    const { count, error: countError } = await supabase
      .from("admin_users")
      .select("user_id", { count: "exact", head: true });

    if (countError) {
      throw new Error(countError.message);
    }

    const { data: adminRow, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", signedInUserId)
      .maybeSingle();

    if (adminError) {
      throw new Error(adminError.message);
    }

    if ((count ?? 0) > 0 && !adminRow) {
      await supabase.auth.signOut();
      throw new Error("This email is not on the approved uploader list.");
    }

    if ((count ?? 0) === 0) {
      return "Signed in. This is the first admin bootstrap session. Claim access below.";
    }

    return "Signed in successfully.";
  };

  const signOut = async () => {
    if (!supabase) {
      return;
    }

    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new Error(error.message);
    }
  };

  const claimAdminAccess = async () => {
    if (!supabase || !session?.user) {
      throw new Error("Sign in first.");
    }

    const { error } = await supabase.from("admin_users").insert({
      user_id: session.user.id,
      email: session.user.email ?? null,
    });

    if (error) {
      throw new Error(
        error.message.includes("row-level")
          ? "Initial admin access has already been claimed. Use an approved admin account or whitelist this user in Supabase."
          : error.message,
      );
    }

    await refreshPortfolioItems(session);
    return "Admin access granted.";
  };

  const savePortfolioItem = async (item: EditablePortfolioItem) => {
    if (!supabase || !session?.user) {
      throw new Error("Admin access is required.");
    }

    const title = item.title.trim();
    const mediaUrl = item.media_url.trim();
    const thumbnailUrl = item.thumbnail_url.trim();
    const externalUrl = item.external_url.trim();

    if (!title) {
      throw new Error("Title is required.");
    }

    if (item.content_type === "website" && !externalUrl) {
      throw new Error("Website items need an external URL before they can be saved.");
    }

    const needsMedia = item.content_type === "video" || item.content_type === "image" || item.content_type === "music";
    if (needsMedia && !mediaUrl && !externalUrl) {
      throw new Error("Upload the media file or paste an external media link before saving this item.");
    }

    const payload = {
      content_type: item.content_type,
      title,
      slug: slugify(title),
      description: item.description.trim() || null,
      media_url: mediaUrl || null,
      thumbnail_url: thumbnailUrl || null,
      external_url: externalUrl || null,
      tags: item.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      sort_order: item.sort_order,
      is_featured: item.is_featured,
      is_published: item.is_published,
      created_by: session.user.id,
      metadata: {
        logo_url: item.logo_url?.trim() || null,
        case_study: item.case_study?.trim() || null,
      },
    };

    const response = item.id
      ? await supabase.from("portfolio_items").update(payload).eq("id", item.id)
      : await supabase.from("portfolio_items").insert(payload);

    if (response.error) {
      throw new Error(response.error.message);
    }

    await refreshPortfolioItems(session);
    return item.id ? "Portfolio item updated." : "Portfolio item added.";
  };

  const deletePortfolioItem = async (id: string) => {
    if (!supabase) {
      throw new Error("Supabase is not configured yet.");
    }

    const { error } = await supabase.from("portfolio_items").delete().eq("id", id);
    if (error) {
      throw new Error(error.message);
    }

    await removeFeaturedFor(id);

    await refreshPortfolioItems(session);
    return "Portfolio item deleted.";
  };

  const uploadPortfolioFile = async (
    file: File,
    contentType: PortfolioItem["content_type"],
    variant: "media" | "thumbnail" | "logo",
    onProgress?: (progress: number) => void,
  ) => {
    if (!supabase || !session?.user) {
      throw new Error("Admin access is required.");
    }

    const effectiveType = (variant === "thumbnail" || variant === "logo") ? "image" : contentType;
    // Large PNGs and JPEGs are stored as smaller WebP files.
    if (effectiveType === "image") file = await toWebp(file);
    const bucket = getBucketForContentType(effectiveType);
    const filePath = `${session.user.id}/${Date.now()}-${sanitizeFileName(file.name)}`;
    const maxSize = uploadSizeLimits[effectiveType as keyof typeof uploadSizeLimits];
    const normalizedType = file.type?.trim().toLowerCase();
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

    if (maxSize && file.size > maxSize) {
      throw new Error(
        `This ${effectiveType} file is too large (${formatUploadLimit(file.size)}). The limit is ${formatUploadLimit(maxSize)}.`,
      );
    }

    if (!supabaseUrl || !publishableKey || !session.access_token) {
      throw new Error("Your upload session is not ready. Please sign in again and retry.");
    }

    const handleUploadError = (error: unknown) => {
      const message = error instanceof Error ? error.message.toLowerCase() : "";

      if (message.includes("mime") || message.includes("content type")) {
        throw new Error("This file type was blocked by storage rules. Please try the upload again.");
      }

      if (message.includes("payload too large") || message.includes("413") || message.includes("size") || message.includes("large")) {
        throw new Error(`This ${effectiveType} file is still being rejected as too large by the upload gateway.`);
      }

      throw new Error(error instanceof Error ? `Upload failed: ${error.message}` : "Upload failed.");
    };

    onProgress?.(0);

    try {
      if (file.size > resumableUploadThreshold) {
        await new Promise<void>((resolve, reject) => {
          const upload = new tus.Upload(file, {
            endpoint: getStorageResumableEndpoint(supabaseUrl),
            retryDelays: [0, 3000, 5000, 10000, 20000],
            headers: {
              authorization: `Bearer ${session.access_token}`,
              apikey: publishableKey,
              "x-upsert": "false",
            },
            uploadDataDuringCreation: true,
            removeFingerprintOnSuccess: true,
            chunkSize: resumableChunkSize,
            metadata: {
              bucketName: bucket,
              objectName: filePath,
              contentType: normalizedType || file.type || "application/octet-stream",
              cacheControl: "3600",
            },
            onError: (error) => reject(error),
            onProgress: (bytesUploaded, bytesTotal) => {
              if (bytesTotal > 0) {
                onProgress?.(Math.min(99, Math.round((bytesUploaded / bytesTotal) * 100)));
              }
            },
            onSuccess: () => {
              onProgress?.(100);
              resolve();
            },
          });

          upload.findPreviousUploads()
            .then((previousUploads) => {
              if (previousUploads.length > 0) {
                upload.resumeFromPreviousUpload(previousUploads[0]);
              }

              upload.start();
            })
            .catch(reject);
        });
      } else {
        await new Promise<void>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open("POST", `${supabaseUrl}/storage/v1/object/${bucket}/${filePath}`);
          xhr.setRequestHeader("apikey", publishableKey);
          xhr.setRequestHeader("Authorization", `Bearer ${session.access_token}`);
          xhr.setRequestHeader("x-upsert", "false");
          xhr.setRequestHeader("cache-control", "3600");

          if (normalizedType) {
            xhr.setRequestHeader("Content-Type", normalizedType);
          }

          xhr.upload.onprogress = (event) => {
            if (event.lengthComputable && event.total > 0) {
              onProgress?.(Math.min(99, Math.round((event.loaded / event.total) * 100)));
            }
          };

          xhr.onerror = () => {
            reject(new Error("Upload failed due to a network error."));
          };

          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              onProgress?.(100);
              resolve();
              return;
            }

            try {
              const parsed = JSON.parse(xhr.responseText) as { error?: string; message?: string };
              reject(new Error(parsed.error ?? parsed.message ?? `Upload failed with status ${xhr.status}.`));
            } catch {
              reject(new Error(`Upload failed with status ${xhr.status}.`));
            }
          };

          xhr.send(file);
        });
      }
    } catch (error) {
      handleUploadError(error);
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
    return data.publicUrl;
  };

  const togglePublished = async (item: PortfolioItem) => {
    if (!supabase) {
      throw new Error("Supabase is not configured yet.");
    }

    const { error } = await supabase
      .from("portfolio_items")
      .update({ is_published: !item.is_published })
      .eq("id", item.id);

    if (error) {
      throw new Error(error.message);
    }

    await refreshPortfolioItems(session);
    return item.is_published ? "Item unpublished." : "Item published.";
  };

  const saveSiteVideo = async (video: EditableSiteVideo) => {
    if (!supabase || !session?.user) {
      throw new Error("Admin access is required.");
    }

    const payload = {
      section: video.section,
      video_url: video.video_url.trim() || null,
      thumbnail_url: video.thumbnail_url.trim() || null,
      title: video.title || null,
      description: video.description || null,
      sort_order: video.sort_order ?? 0,
    };

    if (video.id) {
      const response = await supabase.from("site_videos").update(payload).eq("id", video.id);
      if (response.error) {
        throw new Error(response.error.message);
      }
    } else {
      const response = await supabase.from("site_videos").insert(payload);
      if (response.error) {
        throw new Error(response.error.message);
      }
    }

    await refreshSiteVideos();
    return video.id ? "Site video updated." : "Site video saved.";
  };

  const saveFeaturedItem = async (item: EditableFeaturedItem) => {
    if (!supabase || !session?.user || !item.id) {
      throw new Error("Admin access is required.");
    }

    const { error } = await supabase
      .from("featured_items")
      .update({
        blurb: item.blurb.trim() || null,
        image_url: item.image_url.trim() || null,
        cta_label: item.cta_label.trim() || "VIEW NOW",
        sort_order: item.sort_order ?? 0,
        is_published: item.is_published,
        updated_at: new Date().toISOString(),
      })
      .eq("id", item.id);
    if (error) {
      throw new Error(error.message);
    }

    await refreshFeaturedItems();
    return "Featured item updated.";
  };

  const addFeaturedItem = async (itemType: FeaturedItem["item_type"], itemId: string) => {
    if (!supabase || !session?.user) {
      throw new Error("Admin access is required.");
    }

    const nextOrder = featuredItems.reduce((max, entry) => Math.max(max, entry.sort_order), 0) + 10;
    const { error } = await supabase
      .from("featured_items")
      .insert({ item_type: itemType, item_id: itemId, sort_order: nextOrder });
    if (error) {
      throw new Error(error.message);
    }

    await refreshFeaturedItems();
    return "Added to the home page. Add a short logline in the Featured (Home) tab.";
  };

  // Keep the home carousel free of pointers to deleted content.
  const removeFeaturedFor = async (itemId: string) => {
    if (!supabase) {
      return;
    }
    await supabase.from("featured_items").delete().eq("item_id", itemId);
    await refreshFeaturedItems();
  };

  const deleteFeaturedItem = async (id: string) => {
    if (!supabase) {
      throw new Error("Supabase is not configured yet.");
    }

    const { error } = await supabase.from("featured_items").delete().eq("id", id);
    if (error) {
      throw new Error(error.message);
    }

    await refreshFeaturedItems();
    return "Featured item deleted.";
  };

  const saveAIProject = async (project: AIProject) => {
    if (!supabase || !session?.user) {
      throw new Error("Admin access is required.");
    }

    if (!project.title.trim()) {
      throw new Error("Title is required.");
    }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(project.slug)) {
      throw new Error("The page address (slug) may only use lowercase letters, numbers and single hyphens.");
    }

    const row = aiProjectToRow(project);
    const { error } = project.id
      ? await supabase.from("ai_projects").update({ ...row, updated_at: new Date().toISOString() }).eq("id", project.id)
      : await supabase.from("ai_projects").insert(row);

    if (error) {
      throw new Error(error.code === "23505" ? "Another project already uses that page address." : error.message);
    }

    await refreshAIProjects();
    return project.id ? "Project page saved." : "Project page created.";
  };

  const deleteAIProject = async (id: string) => {
    if (!supabase) {
      throw new Error("Supabase is not configured yet.");
    }

    const { error } = await supabase.from("ai_projects").delete().eq("id", id);
    if (error) {
      throw new Error(error.message);
    }

    await refreshAIProjects();
    return "Project page deleted.";
  };

  const saveProduct = async (product: Product) => {
    if (!supabase || !session?.user) {
      throw new Error("Admin access is required.");
    }

    if (!product.name.trim()) {
      throw new Error("Name is required.");
    }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(product.slug)) {
      throw new Error("The page address (slug) may only use lowercase letters, numbers and single hyphens.");
    }
    if (RESERVED_PRODUCT_SLUGS.includes(product.slug)) {
      throw new Error("That page address is reserved. Choose another.");
    }
    if ((product.demoUrl && !isSafeLink(product.demoUrl)) || (product.docsUrl && !isSafeLink(product.docsUrl))) {
      throw new Error("Demo and documentation links must start with https:// (or / for a page on this site).");
    }
    if ((product.purchaseType === "paypal" || product.paypalUrl) && !isPayPalUrl(product.paypalUrl)) {
      throw new Error("PayPal link must be an https:// link on paypal.com or paypal.me.");
    }

    const row = productToRow(product);
    const { error } = product.id
      ? await supabase.from("products").update({ ...row, updated_at: new Date().toISOString() }).eq("id", product.id)
      : await supabase.from("products").insert(row);

    if (error) {
      throw new Error(error.code === "23505" ? "Another product already uses that page address." : error.message);
    }

    await refreshProducts();
    return product.id ? "Product saved." : "Product created.";
  };

  const deleteProduct = async (id: string) => {
    if (!supabase) {
      throw new Error("Supabase is not configured yet.");
    }

    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) {
      throw new Error(error.message);
    }

    await refreshProducts();
    return "Product deleted.";
  };

  const saveCaseStudy = async (study: CaseStudy) => {
    if (!supabase || !session?.user) {
      throw new Error("Admin access is required.");
    }

    if (!study.title.trim()) {
      throw new Error("Title is required.");
    }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(study.slug)) {
      throw new Error("The page address (slug) may only use lowercase letters, numbers and single hyphens.");
    }
    if (study.liveUrl.trim() && !/^https?:\/\//i.test(study.liveUrl.trim())) {
      throw new Error("The live site address must start with https://");
    }

    const row = caseStudyToRow(study);
    const { error } = study.id
      ? await supabase.from("case_studies").update({ ...row, updated_at: new Date().toISOString() }).eq("id", study.id)
      : await supabase.from("case_studies").insert(row);

    if (error) {
      throw new Error(error.code === "23505" ? "Another case study already uses that page address." : error.message);
    }

    await refreshCaseStudies();
    return study.id ? "Case study saved." : "Case study created.";
  };

  const deleteCaseStudy = async (id: string) => {
    if (!supabase) {
      throw new Error("Supabase is not configured yet.");
    }

    const { error } = await supabase.from("case_studies").delete().eq("id", id);
    if (error) {
      throw new Error(error.message);
    }

    await refreshCaseStudies();
    return "Case study deleted.";
  };

  const deleteSiteVideo = async (id: string) => {
    if (!supabase) {
      throw new Error("Supabase is not configured yet.");
    }

    const { error } = await supabase.from("site_videos").delete().eq("id", id);
    if (error) {
      throw new Error(error.message);
    }

    await removeFeaturedFor(id);

    await refreshSiteVideos();
    return "Site video deleted.";
  };

  const uploadSiteVideo = async (
    file: File,
    section: string,
    variant: "video" | "thumbnail",
    onProgress?: (progress: number) => void,
  ) => {
    if (!supabase || !session?.user) {
      throw new Error("Admin access is required.");
    }

    if (variant === "thumbnail") file = await toWebp(file);
    const bucket = variant === "thumbnail" ? "portfolio-images" : "portfolio-videos";
    const filePath = `${session.user.id}/site-${section}-${Date.now()}-${sanitizeFileName(file.name)}`;
    const maxSize = variant === "thumbnail" ? 50 * 1024 * 1024 : 500 * 1024 * 1024;
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

    if (file.size > maxSize) {
      throw new Error(
        `This ${variant} file is too large (${formatUploadLimit(file.size)}). The limit is ${formatUploadLimit(maxSize)}.`,
      );
    }

    if (!supabaseUrl || !publishableKey || !session.access_token) {
      throw new Error("Your upload session is not ready. Please sign in again and retry.");
    }

    if (file.size > resumableUploadThreshold) {
      // Use resumable upload for large files
      return new Promise<string>((resolve, reject) => {
        const upload = new tus.Upload(file, {
          endpoint: getStorageResumableEndpoint(supabaseUrl),
          retryDelays: [0, 3000, 5000, 10000, 20000],
          uploadDataDuringCreation: true,
          removeFingerprintOnSuccess: true,
          headers: {
            authorization: `Bearer ${session.access_token}`,
            "x-upsert": "false",
          },
          chunkSize: resumableChunkSize,
          metadata: {
            bucketName: bucket,
            objectName: filePath,
            contentType: file.type,
            cacheControl: "3600",
          },
          onError: (error) => {
            reject(new Error(`Upload failed: ${error.message}`));
          },
          onProgress: (bytesUploaded, bytesTotal) => {
            onProgress?.(Math.round((bytesUploaded / bytesTotal) * 100));
          },
          onSuccess: () => {
            const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
            resolve(data.publicUrl);
          },
        });

        upload.start();
      });
    } else {
      // Use standard upload for small files
      const { error } = await supabase.storage.from(bucket).upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

      if (error) {
        throw new Error(error.message);
      }

      const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
      return data.publicUrl;
    }
  };

  const submitProjectInquiry = async (data: InquirySubmissionData) => {
    if (!supabase) {
      console.log("Supabase not configured. Mocking inquiry submission:", data);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      return;
    }

    const { error } = await supabase.from("project_inquiries").insert({
      name: data.name,
      email: data.email,
      phone: data.phone,
      selected_services: data.selectedServices,
      description: data.description,
    });

    if (error) {
      throw new Error(error.message);
    }
  };

  const submitQFnBDemoRequest = async (data: QFnBDemoSubmissionData) => {
    if (!supabase) {
      console.log("Supabase not configured. Mocking Q F&B Demo submission:", data);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      return;
    }

    const { error } = await supabase.from("project_inquiries").insert({
      name: data.fullName,
      email: data.workEmail,
      phone: data.phone,
      company: data.restaurantName,
      job_title: data.role,
      selected_services: ["Q F&B Private Demo"],
      requirements: {
        leadType: "q-fnb-demo",
        source: "Q F&B Private Demo",
        businessType: data.businessType,
        outlets: data.outlets,
        currentReservationMethod: data.currentReservationMethod,
        interests: data.interests,
        preferredContactMethod: data.preferredContactMethod,
        subject: `New Q F&B Demo Request — ${data.restaurantName}`,
      },
      description: `[Q F&B PRIVATE DEMO REQUEST]
Restaurant / Business: ${data.restaurantName}
Role: ${data.role}
Business Type: ${data.businessType}
Outlets: ${data.outlets}
Current Reservation Method: ${data.currentReservationMethod}
Interests: ${data.interests.length > 0 ? data.interests.join(", ") : "None selected"}
Preferred Contact Method: ${data.preferredContactMethod}
Operation Details: ${data.message || "None provided"}`,
    });

    if (error) {
      throw new Error(error.message);
    }
  };

  const shellProps = {
    currentPage: shownPage,
    // A hidden page stays blank until the latest settings arrive.
    isPageLoading: isPageHidden && !isVisibilityLoaded,
    isPreviewingHidden: isPageHidden && isAdmin,
    isScrolled,
    isContactModalOpen,
    isAdmin,
    isSupabaseConfigured: hasSupabaseEnv,
    isPortfolioLoading,
    portfolioItems,
    siteVideos,
    featuredItems,
    aiProjects,
    caseStudies,
    onSaveCaseStudy: saveCaseStudy,
    onDeleteCaseStudy: deleteCaseStudy,
    products,
    onSaveProduct: saveProduct,
    onDeleteProduct: deleteProduct,
    userEmail: session?.user.email,
    onOpenContactModal: openContactModal,
    onCloseContactModal: closeContactModal,
    onNavigateHome: () => navigateToPage("home"),
    onNavigateServices: () => {
      navigateToPage("home");
      scrollToAnchor(SERVICES_ANCHOR);
    },
    onNavigateAbout: () => navigateToPage("about"),
    onNavigateAIDubbing: () => navigateToPage("ai-dubbing"),
    onNavigateAIVideo: () => navigateToPage("ai-video"),
    onNavigateWebDev: () => navigateToPage("web-dev"),
    onNavigateAudioPlugins: () => navigateToPage("audio-plugins"),
    onNavigateProducts: () => navigateToPage("products"),
    onNavigateQFnB: () => navigateToPage("q-fnb"),
    onNavigateQFnBDemo: () => navigateToPage("q-fnb-demo"),
    onNavigateQTransition: () => navigateToPage("q-transition"),
    onNavigatePortfolio: () => navigateToPage("portfolio"),
    onNavigateAdmin: () => navigateToPage("admin"),
    onNavigatePage: (page: string, params?: Record<string, string>) => navigateToPage(page as PageView, params),
    onNavigatePrivacy: () => navigateToPage("privacy"),
    onNavigateTerms: () => navigateToPage("terms"),
    onNavigateCookies: () => navigateToPage("cookies"),
    onNavigateContact: () => navigateToPage("contact"),
    onNavigateContactWithServices: (services: string[]) => {
      navigateToPage("contact");
      setContactPresetServices(services);
    },
    contactPresetServices,
    onSignIn: signIn,
    onSignOut: signOut,
    onClaimAdmin: claimAdminAccess,
    onSaveItem: savePortfolioItem,
    onDeleteItem: deletePortfolioItem,
    onTogglePublished: togglePublished,
    onUploadFile: uploadPortfolioFile,
    onSaveSiteVideo: saveSiteVideo,
    onDeleteSiteVideo: deleteSiteVideo,
    onSaveAIProject: saveAIProject,
    onDeleteAIProject: deleteAIProject,
    onSaveFeaturedItem: saveFeaturedItem,
    onAddFeaturedItem: addFeaturedItem,
    onDeleteFeaturedItem: deleteFeaturedItem,
    onUploadSiteVideo: uploadSiteVideo,
    onSubmitInquiry: submitProjectInquiry,
    onSubmitQFnBDemoRequest: submitQFnBDemoRequest,
  };

  return (
    <VisibilityContext.Provider value={{ visibility, setVisible }}>
      <SiteContentContext.Provider value={{ content, saveContent }}>
        <AppShell {...shellProps} />
      </SiteContentContext.Provider>
    </VisibilityContext.Provider>
  );
}
