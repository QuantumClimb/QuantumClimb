import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  AppWindow,
  ArrowUp,
  Gamepad2,
  Puzzle,
  Globe,
  ImageIcon,
  Lock,
  LogOut,
  Music4,
  Pencil,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import { PRODUCT_CONTENT_TYPES, type FeaturedItem, type PortfolioContentType, type PortfolioItem, type SiteVideo } from "../lib/supabase";
import { AIProjectsAdminTab } from "./AdminProjects";
import type { AIProject } from "../lib/aiProjects";
import { findFeaturedSource, getSourceBadge, getSourceImages, getSourceTitle } from "../lib/featured";

type AdminDashboardProps = Readonly<{
  isConfigured: boolean;
  isLoading: boolean;
  isAdmin: boolean;
  userEmail?: string;
  items: PortfolioItem[];
  siteVideos: SiteVideo[];
  featuredItems: FeaturedItem[];
  aiProjects: AIProject[];
  onSaveAIProject: (project: AIProject) => Promise<string>;
  onDeleteAIProject: (id: string) => Promise<string>;
  onSaveFeaturedItem: (item: EditableFeaturedItem) => Promise<string>;
  onAddFeaturedItem: (itemType: FeaturedItem["item_type"], itemId: string) => Promise<string>;
  onDeleteFeaturedItem: (id: string) => Promise<string>;
  onSignIn: (email: string, password: string) => Promise<string>;
  onSignOut: () => Promise<void>;
  onClaimAdmin: () => Promise<string>;
  onSaveItem: (item: EditablePortfolioItem) => Promise<string>;
  onDeleteItem: (id: string) => Promise<string>;
  onTogglePublished: (item: PortfolioItem) => Promise<string>;
  onUploadFile: (
    file: File,
    contentType: PortfolioContentType,
    variant: "media" | "thumbnail" | "logo",
    onProgress?: (progress: number) => void,
  ) => Promise<string>;
  onSaveSiteVideo: (video: EditableSiteVideo) => Promise<string>;
  onDeleteSiteVideo: (id: string) => Promise<string>;
  onUploadSiteVideo: (
    file: File,
    section: string,
    variant: "video" | "thumbnail",
    onProgress?: (progress: number) => void,
  ) => Promise<string>;
}>;

export type EditablePortfolioItem = {
  id?: string;
  content_type: PortfolioContentType;
  title: string;
  description: string;
  media_url: string;
  thumbnail_url: string;
  external_url: string;
  logo_url: string;
  case_study: string;
  tags: string;
  sort_order: number;
  is_featured: boolean;
  is_published: boolean;
};

export type EditableFeaturedItem = {
  id?: string;
  blurb: string;
  image_url: string;
  cta_label: string;
  sort_order: number;
  is_published: boolean;
};

export type EditableSiteVideo = {
  id?: string;
  section: string;
  video_url: string;
  thumbnail_url: string;
  title: string;
  description: string;
  sort_order: number;
};

type DropVariant = "media" | "thumbnail" | "logo";
type UploadVariant = DropVariant | "video";

type UploadState = {
  variant: UploadVariant;
  fileName: string;
  progress: number;
};

const emptyForm: EditablePortfolioItem = {
  content_type: "app",
  title: "",
  description: "",
  media_url: "",
  thumbnail_url: "",
  external_url: "",
  logo_url: "",
  case_study: "",
  tags: "",
  sort_order: 0,
  is_featured: false,
  is_published: false,
};

const contentTypeMeta = {
  video: { label: "Video", icon: Video },
  image: { label: "Image", icon: ImageIcon },
  music: { label: "Music", icon: Music4 },
  website: { label: "Website", icon: Globe },
  game: { label: "Game", icon: Gamepad2 },
  plugin: { label: "Plugin", icon: Puzzle },
  app: { label: "App", icon: AppWindow },
} satisfies Record<PortfolioContentType, { label: string; icon: typeof Video }>;

function toEditableItem(item: PortfolioItem): EditablePortfolioItem {
  return {
    id: item.id,
    content_type: item.content_type,
    title: item.title,
    description: item.description ?? "",
    media_url: item.media_url ?? "",
    thumbnail_url: item.thumbnail_url ?? "",
    external_url: item.external_url ?? "",
    logo_url: item.metadata?.logo_url ?? "",
    case_study: item.metadata?.case_study ?? "",
    tags: item.tags.join(", "),
    sort_order: item.sort_order ?? 0,
    is_featured: item.is_featured,
    is_published: item.is_published,
  };
}

function sortItems(items: PortfolioItem[]) {
  return [...items].sort((left, right) => {
    if (left.is_featured !== right.is_featured) {
      return left.is_featured ? -1 : 1;
    }

    if (left.sort_order !== right.sort_order) {
      return left.sort_order - right.sort_order;
    }

    return new Date(right.created_at).getTime() - new Date(left.created_at).getTime();
  });
}

function getAcceptValue(contentType: PortfolioContentType) {
  if (contentType === "image") {
    return "image/*";
  }

  if (contentType === "music") {
    return "audio/*";
  }

  if (contentType === "video") {
    return "video/*";
  }

  if (contentType === "game" || contentType === "plugin" || contentType === "app") {
    return "image/*,video/*";
  }

  return "*/*";
}

function PreviewCard({ form }: Readonly<{ form: EditablePortfolioItem }>) {
  const previewTitle = form.title.trim() || "Untitled portfolio item";
  const previewDescription = form.description.trim() || "Add a description to see how your content will read before publishing.";
  const previewTags = form.tags.split(",").map((tag) => tag.trim()).filter(Boolean);
  const previewUrl = form.thumbnail_url || form.media_url;
  const Icon = contentTypeMeta[form.content_type].icon;

  return (
    <div className="overflow-hidden border border-white/10 bg-black/40">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-purple-300">Draft preview</p>
          <p className="text-sm text-zinc-500">How this card may appear on the portfolio page</p>
        </div>
        <span className="border border-white/10 px-2 py-1 text-xs text-zinc-300">
          {form.is_featured ? "Featured" : `Order ${form.sort_order}`}
        </span>
      </div>

      <div className="space-y-4 p-4">
        <div className="flex aspect-video items-center justify-center overflow-hidden border border-white/10 bg-zinc-950">
          {form.content_type === "image" && previewUrl ? (
            <img src={previewUrl} alt={previewTitle} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
          ) : form.content_type === "video" && form.thumbnail_url ? (
            <img src={form.thumbnail_url} alt={previewTitle} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
          ) : form.content_type === "music" ? (
            <div className="flex flex-col items-center gap-3 text-zinc-300">
              <Music4 className="h-10 w-10 text-purple-400" />
              <span className="text-sm">Audio preview ready</span>
            </div>
          ) : form.content_type === "website" ? (
            <div className="flex flex-col items-center gap-3 text-zinc-300">
              <Globe className="h-10 w-10 text-purple-400" />
              <span className="text-sm">Website card preview</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 text-zinc-300">
              <Icon className="h-10 w-10 text-purple-400" />
              <span className="text-sm">Upload media to preview</span>
            </div>
          )}
        </div>

        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-purple-300">{contentTypeMeta[form.content_type].label}</p>
          <h3 className="mt-1 text-xl font-semibold text-white">{previewTitle}</h3>
          <p className="mt-2 text-sm text-zinc-400">{previewDescription}</p>
        </div>

        {previewTags.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {previewTags.map((tag) => (
              <span key={tag} className="bg-purple-500/10 px-2 py-1 text-xs text-purple-300">
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

const SHOWCASE_SECTIONS = {
  "dubbing-showcase": {
    section: "media_player",
    label: "AI Dubbing Showcase",
    page: "AI Dubbing page",
    blurb: "Dubbing demo videos shown on the AI Dubbing page.",
  },
  "film-showcase": {
    section: "ai_video",
    label: "AI Video Showcase",
    page: "AI Video page",
    blurb: "AI film-making videos shown on the AI Video page.",
  },
} as const;

const emptySiteVideo: EditableSiteVideo = {
  section: "media_player",
  video_url: "",
  thumbnail_url: "",
  title: "",
  description: "",
  sort_order: 0,
};

export function AdminDashboardSection({
  isConfigured,
  isLoading,
  isAdmin,
  userEmail,
  items,
  siteVideos,
  featuredItems: featuredSlides,
  aiProjects,
  onSaveAIProject,
  onDeleteAIProject,
  onSaveFeaturedItem,
  onAddFeaturedItem,
  onDeleteFeaturedItem,
  onSignIn,
  onSignOut,
  onClaimAdmin,
  onSaveItem,
  onDeleteItem,
  onTogglePublished,
  onUploadFile,
  onSaveSiteVideo,
  onDeleteSiteVideo,
  onUploadSiteVideo,
}: AdminDashboardProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState<EditablePortfolioItem>(emptyForm);
  const [siteVideoForm, setSiteVideoForm] = useState<EditableSiteVideo>(emptySiteVideo);
  const [activeTab, setActiveTab] = useState<"featured" | "film-showcase" | "project-pages" | "dubbing-showcase" | "websites" | "products">("featured");
  // Unsaved logline / image edits in the Featured tab, keyed by featured item id.
  const [featuredDrafts, setFeaturedDrafts] = useState<Record<string, { blurb: string; image_url: string }>>({});
  const [featuredUploadTarget, setFeaturedUploadTarget] = useState<string | null>(null);
  const featuredImageInputRef = useRef<HTMLInputElement | null>(null);
  const siteThumbnailInputRef = useRef<HTMLInputElement | null>(null);
  const [dragTarget, setDragTarget] = useState<DropVariant | null>(null);
  const [uploadState, setUploadState] = useState<UploadState | null>(null);
  const mediaInputRef = useRef<HTMLInputElement | null>(null);
  const thumbnailInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const groupedCount = useMemo(() => ({
    video: items.filter((item) => item.content_type === "video").length,
    image: items.filter((item) => item.content_type === "image").length,
    music: items.filter((item) => item.content_type === "music").length,
    website: items.filter((item) => item.content_type === "website").length,
    game: items.filter((item) => item.content_type === "game").length,
    plugin: items.filter((item) => item.content_type === "plugin").length,
    app: items.filter((item) => item.content_type === "app").length,
  }), [items]);

  const sortedItems = useMemo(() => sortItems(items), [items]);
  const featuredItems = useMemo(() => sortedItems.filter((item) => item.is_featured), [sortedItems]);

  useEffect(() => {
    if (activeTab === "websites") {
      setForm((current) => {
        if (current.content_type !== "website") {
          return { ...emptyForm, content_type: "website" };
        }
        return current;
      });
    } else if (activeTab === "products") {
      setForm((current) => {
        if (!PRODUCT_CONTENT_TYPES.includes(current.content_type)) {
          return { ...emptyForm, content_type: "app" };
        }
        return current;
      });
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === "dubbing-showcase" || activeTab === "film-showcase") {
      const section = SHOWCASE_SECTIONS[activeTab].section;
      setSiteVideoForm((current) => (current.section === section ? current : { ...emptySiteVideo, section }));
    }
  }, [activeTab]);

  const handleAction = async (action: () => Promise<string>) => {
    try {
      setIsSubmitting(true);
      const message = await action();
      setStatus(message);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEditing = (item: PortfolioItem) => {
    setForm(toEditableItem(item));
    setStatus(`Editing ${item.title}`);
    if (item.content_type === "website") {
      setActiveTab("websites");
    } else {
      setActiveTab("products");
    }
    globalThis.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startEditingSiteVideo = (video: SiteVideo) => {
    setSiteVideoForm({
      id: video.id,
      section: video.section,
      video_url: video.video_url ?? "",
      thumbnail_url: video.thumbnail_url ?? "",
      title: video.title ?? "",
      description: video.description ?? "",
      sort_order: video.sort_order,
    });
    setStatus(`Editing site video: ${video.title || "Untitled"}`);
    setActiveTab(video.section === "ai_video" ? "film-showcase" : "dubbing-showcase");
    globalThis.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setForm(emptyForm);
    setStatus("Editor reset.");
  };

  const handleFileUpload = async (file: File | undefined, variant: DropVariant) => {
    if (!file) {
      return;
    }

    try {
      setIsSubmitting(true);
      setUploadState({ variant, fileName: file.name, progress: 0 });
      setStatus(variant === "media" ? `Uploading media: ${file.name}` : variant === "logo" ? `Uploading logo: ${file.name}` : `Uploading thumbnail: ${file.name}`);

      const uploadedUrl = await onUploadFile(file, form.content_type, variant, (progress) => {
        setUploadState({ variant, fileName: file.name, progress });
      });

      setForm((current) => {
        if (variant === "media") {
          return { ...current, media_url: uploadedUrl };
        }
        if (variant === "logo") {
          return { ...current, logo_url: uploadedUrl };
        }
        return { ...current, thumbnail_url: uploadedUrl };
      });

      setUploadState({ variant, fileName: file.name, progress: 100 });
      setStatus(variant === "media" ? "Media uploaded successfully." : variant === "logo" ? "Logo uploaded successfully." : "Thumbnail uploaded successfully.");
    } catch (error) {
      setUploadState(null);
      setStatus(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setIsSubmitting(false);
      globalThis.setTimeout(() => {
        setUploadState((current) => (current?.fileName === file.name ? null : current));
      }, 1200);
    }
  };

  const handleSiteVideoUpload = async (file: File | undefined, variant: "video" | "thumbnail") => {
    if (!file) {
      return;
    }

    try {
      setIsSubmitting(true);
      setUploadState({ variant, fileName: file.name, progress: 0 });
      setStatus(variant === "video" ? `Uploading video: ${file.name}` : `Uploading thumbnail: ${file.name}`);

      const uploadedUrl = await onUploadSiteVideo(file, siteVideoForm.section, variant, (progress) => {
        setUploadState({ variant, fileName: file.name, progress });
      });

      setSiteVideoForm((current) => {
        if (variant === "video") {
          return { ...current, video_url: uploadedUrl };
        }

        return { ...current, thumbnail_url: uploadedUrl };
      });

      setUploadState({ variant, fileName: file.name, progress: 100 });
      setStatus(variant === "video" ? "Video uploaded successfully." : "Thumbnail uploaded successfully.");
    } catch (error) {
      setUploadState(null);
      setStatus(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setIsSubmitting(false);
      globalThis.setTimeout(() => {
        setUploadState((current) => (current?.fileName === file.name ? null : current));
      }, 1200);
    }
  };

  const quickUpdate = async (item: PortfolioItem, patch: Partial<EditablePortfolioItem>) => {
    const editable = toEditableItem(item);
    return onSaveItem({ ...editable, ...patch });
  };

  const quickUpdateSiteVideo = async (video: SiteVideo, patch: Partial<EditableSiteVideo>) => {
    return onSaveSiteVideo({
      id: video.id,
      section: video.section,
      video_url: video.video_url ?? "",
      thumbnail_url: video.thumbnail_url ?? "",
      title: video.title ?? "",
      description: video.description ?? "",
      sort_order: video.sort_order,
      ...patch,
    });
  };

  const sortedFeatured = useMemo(
    () => [...featuredSlides].sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at)),
    [featuredSlides],
  );

  const toEditableFeatured = (item: FeaturedItem): EditableFeaturedItem => ({
    id: item.id,
    blurb: item.blurb ?? "",
    image_url: item.image_url ?? "",
    cta_label: item.cta_label,
    sort_order: item.sort_order,
    is_published: item.is_published,
  });

  const getFeaturedDraft = (item: FeaturedItem) =>
    featuredDrafts[item.id] ?? { blurb: item.blurb ?? "", image_url: item.image_url ?? "" };

  const updateFeaturedDraft = (item: FeaturedItem, patch: Partial<{ blurb: string; image_url: string }>) =>
    setFeaturedDrafts((current) => ({ ...current, [item.id]: { ...getFeaturedDraft(item), ...patch } }));

  const saveFeaturedDraft = async (item: FeaturedItem) => {
    const draft = getFeaturedDraft(item);
    const message = await onSaveFeaturedItem({ ...toEditableFeatured(item), ...draft });
    setFeaturedDrafts((current) => {
      const next = { ...current };
      delete next[item.id];
      return next;
    });
    return message;
  };

  const homeFeatureFor = (itemType: FeaturedItem["item_type"], itemId: string) =>
    featuredSlides.find((entry) => entry.item_type === itemType && entry.item_id === itemId);

  const toggleHomeFeature = (itemType: FeaturedItem["item_type"], itemId: string) => {
    const existing = homeFeatureFor(itemType, itemId);
    return existing ? onDeleteFeaturedItem(existing.id) : onAddFeaturedItem(itemType, itemId);
  };

  const renderHomeFeatureToggle = (itemType: FeaturedItem["item_type"], itemId: string) => {
    const isOnHome = Boolean(homeFeatureFor(itemType, itemId));
    return (
      <button
        onClick={() => handleAction(() => toggleHomeFeature(itemType, itemId))}
        disabled={isSubmitting}
        className={`inline-flex items-center gap-2 border px-3 py-2 text-sm disabled:opacity-40 ${
          isOnHome ? "border-purple-500 bg-purple-500/15 text-purple-200" : "border-white/10 text-white"
        }`}
      >
        <Sparkles className="h-4 w-4" />
        {isOnHome ? "On home page" : "Feature on home"}
      </button>
    );
  };

  // Swap with the neighbour and renumber 10, 20, 30... so ordering works from any start.
  const moveFeatured = async (item: FeaturedItem, direction: -1 | 1) => {
    const list = [...sortedFeatured];
    const index = list.findIndex((entry) => entry.id === item.id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= list.length) {
      return "Already at the edge of this list.";
    }
    [list[index], list[target]] = [list[target], list[index]];
    for (const [position, entry] of list.entries()) {
      const nextOrder = (position + 1) * 10;
      if (entry.sort_order !== nextOrder) {
        await onSaveFeaturedItem({ ...toEditableFeatured(entry), sort_order: nextOrder });
      }
    }
    return "Order updated.";
  };

  const uploadFeaturedImage = async (item: FeaturedItem, file: File) => {
    try {
      setIsSubmitting(true);
      setStatus(`Uploading image: ${file.name}`);
      const url = await onUploadFile(file, "image", "thumbnail");
      updateFeaturedDraft(item, { image_url: url });
      setStatus("Image uploaded. Click Save to keep it.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Swap a video with its neighbour inside its own section, renumbering the whole
  // section 10, 20, 30... so ordering works even when every row started at 0.
  const moveSiteVideo = async (video: SiteVideo, direction: -1 | 1) => {
    const group = siteVideos
      .filter((v) => v.section === video.section)
      .sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at));
    const index = group.findIndex((v) => v.id === video.id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= group.length) {
      return "Already at the edge of this list.";
    }
    [group[index], group[target]] = [group[target], group[index]];
    for (const [position, item] of group.entries()) {
      const nextOrder = (position + 1) * 10;
      if (item.sort_order !== nextOrder) {
        await quickUpdateSiteVideo(item, { sort_order: nextOrder });
      }
    }
    return "Order updated.";
  };

  const fetchMetadata = async () => {
    if (!form.external_url) {
      setStatus("Please enter a valid External URL first.");
      return;
    }
    
    try {
      setIsSubmitting(true);
      setStatus("Fetching metadata...");
      
      const response = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(form.external_url)}`);
      const data = await response.json();
      
      if (!data.contents) {
        throw new Error("Failed to fetch page contents");
      }
      
      const parser = new DOMParser();
      const doc = parser.parseFromString(data.contents, "text/html");
      
      const title = doc.querySelector('meta[property="og:title"]')?.getAttribute("content") || doc.title || "";
      const description = doc.querySelector('meta[property="og:description"]')?.getAttribute("content") || doc.querySelector('meta[name="description"]')?.getAttribute("content") || "";
      const image = doc.querySelector('meta[property="og:image"]')?.getAttribute("content") || "";
      
      setForm((current) => ({
        ...current,
        title: title || current.title,
        description: description || current.description,
        thumbnail_url: image || current.thumbnail_url,
      }));
      
      setStatus("Metadata fetched successfully.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Failed to fetch metadata.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const mediaAccept = getAcceptValue(form.content_type);
  const requiresUpload = form.content_type !== "website" && !form.media_url.trim() && !form.external_url.trim();
  const requiresWebsiteLink = form.content_type === "website" && !form.external_url.trim();

  const renderUploadZone = (
    variant: DropVariant,
    title: string,
    description: string,
    previewUrl: string,
    accept: string,
  ) => {
    const isActive = dragTarget === variant;

    return (
      <button
        type="button"
        disabled={isSubmitting}
        onClick={() => (variant === "media" ? mediaInputRef.current?.click() : variant === "logo" ? logoInputRef.current?.click() : thumbnailInputRef.current?.click())}
        onDragOver={(event) => {
          event.preventDefault();
          setDragTarget(variant);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setDragTarget((current) => (current === variant ? null : current));
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragTarget(null);
          void handleFileUpload(event.dataTransfer.files?.[0], variant);
        }}
        className={`flex min-h-40 flex-col items-center justify-center gap-3 border px-4 py-6 text-center transition disabled:cursor-not-allowed disabled:opacity-70 ${isActive ? "border-purple-400 bg-purple-500/10" : "border-white/10 bg-zinc-950/40 hover:border-white/20"}`}
      >
        {previewUrl ? (
          <img src={previewUrl} alt={title} className="mb-2 h-20 w-full object-cover" referrerPolicy="no-referrer" />
        ) : (
          <Upload className="h-6 w-6 text-purple-400" />
        )}
        <div>
          <p className="text-sm font-semibold text-white">{title}</p>
          <p className="mt-1 text-xs text-zinc-400">{description}</p>
          <p className="mt-2 text-[11px] uppercase tracking-[0.25em] text-purple-300">Drag, drop, or click</p>
        </div>
        <input
          ref={variant === "media" ? mediaInputRef : variant === "logo" ? logoInputRef : thumbnailInputRef}
          type="file"
          className="hidden"
          accept={accept}
          onChange={(event) => {
            void handleFileUpload(event.target.files?.[0], variant);
            event.target.value = "";
          }}
        />
      </button>
    );
  };

  if (!isConfigured) {
    return (
      <section className="border-b border-white/10 pt-32 md:pt-40">
        <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
          <div className="border border-amber-500/30 bg-amber-500/10 p-6 text-amber-100">
            Add the frontend Supabase environment values to your local environment before using the admin tools.
          </div>
        </div>
      </section>
    );
  }

  if (!userEmail) {
    return (
      <section className="border-b border-white/10 pt-32 md:pt-40">
        <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
          <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
            <div className="border border-white/10 bg-black/30 p-6 md:p-8">
              <div className="mb-6 flex items-center gap-3 text-white">
                <Lock className="h-5 w-5 text-purple-400" />
                <h2 className="text-xl font-semibold">Admin sign in</h2>
              </div>
              <div className="space-y-4">
                <input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" className="w-full border border-white/10 bg-black px-4 py-3 text-white" />
                <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" placeholder="Password" className="w-full border border-white/10 bg-black px-4 py-3 text-white" />
                <div className="flex flex-wrap gap-3">
                  <button onClick={() => handleAction(() => onSignIn(email, password))} disabled={isSubmitting} className="bg-white px-5 py-3 text-sm font-semibold text-black">
                    Sign In
                  </button>
                </div>
                <p className="text-sm text-zinc-500">No public sign-up. Access is limited to manually approved uploader accounts.</p>
              </div>
            </div>

            <div className="border border-white/10 bg-zinc-950/50 p-6 md:p-8">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-purple-400">Portfolio Admin</p>
              <h2 className="mt-3 text-3xl font-semibold text-white">A cleaner media workspace</h2>
              <ul className="mt-6 space-y-3 text-sm text-zinc-400">
                <li>• Drag-and-drop uploads for media and thumbnails</li>
                <li>• Preview cards before saving to the live site</li>
                <li>• Featured content queue with ordering controls</li>
                <li>• Dedicated admin workspace for curation</li>
              </ul>
            </div>
          </div>
          {status ? <p className="mt-6 text-sm text-zinc-300">{status}</p> : null}
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="border-b border-white/10 pt-32 md:pt-40">
        <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
          <div className="space-y-6 border border-white/10 bg-black/30 p-6">
            <div className="flex items-center gap-3 text-white">
              <ShieldCheck className="h-5 w-5 text-purple-400" />
              <h2 className="text-xl font-semibold">Signed in as {userEmail}</h2>
            </div>
            <p className="text-zinc-400">
              This account is authenticated but not yet authorized as a portfolio admin. If this is the first admin account, you can claim access below.
            </p>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => handleAction(onClaimAdmin)} disabled={isSubmitting || isLoading} className="bg-white px-5 py-3 text-sm font-semibold text-black">
                Claim Initial Admin Access
              </button>
              <button onClick={() => handleAction(async () => { await onSignOut(); return "Signed out."; })} className="border border-white/20 px-5 py-3 text-sm font-semibold text-white">
                Sign Out
              </button>
            </div>
          </div>
          {status ? <p className="mt-6 text-sm text-zinc-300">{status}</p> : null}
        </div>
      </section>
    );
  }

  return (
    <section className="border-b border-white/10 pt-32 md:pt-40">
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
        <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-4">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-purple-400">Portfolio Admin</p>
            <h1 className="text-4xl font-semibold tracking-tight text-white md:text-6xl">Dedicated content studio</h1>
            <p className="text-base text-zinc-400 md:text-lg">
              Manage uploads, preview portfolio cards, and control the featured order from one workspace.
            </p>
          </div>
          <button onClick={() => handleAction(async () => { await onSignOut(); return "Signed out."; })} className="inline-flex items-center gap-2 border border-white/20 px-4 py-2 text-sm text-white">
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>

        <div className="grid gap-6 xl:grid-cols-[300px_1fr]">
          <aside className="space-y-6">
            <div className="border border-white/10 bg-black/30 p-5">
              <p className="text-xs uppercase tracking-[0.25em] text-purple-300">Signed in</p>
              <p className="mt-2 text-lg font-semibold text-white">{userEmail}</p>
              <p className="mt-2 text-sm text-zinc-400">Use this workspace to curate portfolio sections and publish updates instantly.</p>
            </div>

            <div className="grid gap-3">
              {[
                ["AI Videos", siteVideos.filter((video) => video.section === "ai_video").length],
                ["AI Dubbing", siteVideos.filter((video) => video.section === "media_player").length],
                ["Websites", groupedCount.website],
                ["Products", groupedCount.game + groupedCount.plugin + groupedCount.app],
              ].map(([label, count]) => (
                <div key={label} className="border border-white/10 bg-zinc-950/50 p-4">
                  <p className="text-sm text-zinc-400">{label}</p>
                  <p className="mt-1 text-2xl font-semibold text-white">{count}</p>
                </div>
              ))}
            </div>

            <div className="border border-white/10 bg-zinc-950/50 p-5">
              <div className="flex items-center gap-2 text-white">
                <Sparkles className="h-4 w-4 text-purple-400" />
                <h2 className="text-sm font-semibold uppercase tracking-[0.2em]">Pinned to top</h2>
              </div>
              <div className="mt-4 space-y-3">
                {featuredItems.length === 0 ? (
                  <p className="text-sm text-zinc-500">No featured items yet.</p>
                ) : (
                  featuredItems.map((item) => (
                    <div key={item.id} className="border border-white/10 bg-black/30 p-3">
                      <p className="text-sm font-medium text-white">{item.title}</p>
                      <p className="mt-1 text-xs text-zinc-500">Order {item.sort_order}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </aside>

          <div className="space-y-6">
            {/* Tabs Navigation */}
            <div className="flex border-b border-white/10 overflow-x-auto">
              <button
                onClick={() => setActiveTab("featured")}
                className={`px-6 py-3 text-sm font-semibold tracking-wider uppercase border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === "featured"
                    ? "border-purple-500 text-white font-bold bg-white/5"
                    : "border-transparent text-zinc-400 hover:text-white"
                }`}
              >
                Featured (Home)
              </button>
              <button
                onClick={() => setActiveTab("film-showcase")}
                className={`px-6 py-3 text-sm font-semibold tracking-wider uppercase border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === "film-showcase"
                    ? "border-purple-500 text-white font-bold bg-white/5"
                    : "border-transparent text-zinc-400 hover:text-white"
                }`}
              >
                AI Video
              </button>
              <button
                onClick={() => setActiveTab("project-pages")}
                className={`px-6 py-3 text-sm font-semibold tracking-wider uppercase border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === "project-pages"
                    ? "border-purple-500 text-white font-bold bg-white/5"
                    : "border-transparent text-zinc-400 hover:text-white"
                }`}
              >
                Project Pages
              </button>
              <button
                onClick={() => setActiveTab("dubbing-showcase")}
                className={`px-6 py-3 text-sm font-semibold tracking-wider uppercase border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === "dubbing-showcase"
                    ? "border-purple-500 text-white font-bold bg-white/5"
                    : "border-transparent text-zinc-400 hover:text-white"
                }`}
              >
                AI Dubbing
              </button>
              <button
                onClick={() => setActiveTab("websites")}
                className={`px-6 py-3 text-sm font-semibold tracking-wider uppercase border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === "websites"
                    ? "border-purple-500 text-white font-bold bg-white/5"
                    : "border-transparent text-zinc-400 hover:text-white"
                }`}
              >
                Websites
              </button>
              <button
                onClick={() => setActiveTab("products")}
                className={`px-6 py-3 text-sm font-semibold tracking-wider uppercase border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === "products"
                    ? "border-purple-500 text-white font-bold bg-white/5"
                    : "border-transparent text-zinc-400 hover:text-white"
                }`}
              >
                Products
              </button>
            </div>

            {/* Products: games, plugins and apps (shown on the Products page) */}
            {activeTab === "products" && (
              <>
                <div className="grid gap-6 2xl:grid-cols-[1.1fr_0.9fr]">
                  <div className="border border-white/10 bg-black/30 p-6">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h2 className="text-xl font-semibold text-white">{form.id ? "Edit Item" : "Create New Item"}</h2>
                      <button onClick={resetForm} className="text-sm text-zinc-400 hover:text-white">Reset</button>
                    </div>

                    <div className="grid gap-3">
                      <select 
                        value={form.content_type} 
                        onChange={(event) => setForm((current) => ({ ...current, content_type: event.target.value as EditablePortfolioItem["content_type"] }))} 
                        className="border border-white/10 bg-black px-4 py-3 text-white"
                      >
                        <option value="game">Game</option>
                        <option value="plugin">Plugin</option>
                        <option value="app">App</option>
                      </select>
                      <input value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} placeholder="Title" className="border border-white/10 bg-black px-4 py-3 text-white" />
                      <textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} placeholder="Description" rows={4} className="border border-white/10 bg-black px-4 py-3 text-white" />

                      <div className="grid gap-3 md:grid-cols-2">
                        {renderUploadZone("media", "Main media", "Upload the primary file for this item.", form.media_url, mediaAccept)}
                        {renderUploadZone("thumbnail", "Thumbnail", "Add a cover image for cards and previews.", form.thumbnail_url, "image/*")}
                      </div>
                      {uploadState ? (
                        <div className="border border-purple-500/30 bg-purple-500/10 p-4">
                          <div className="flex items-center justify-between gap-3 text-sm">
                            <p className="font-medium text-white">
                              {uploadState.variant === "media" ? "Uploading main media" : "Uploading thumbnail"}
                            </p>
                            <span className="text-purple-300">{uploadState.progress}%</span>
                          </div>
                          <div className="mt-3 h-2 overflow-hidden bg-zinc-900">
                            <div
                              className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-400 transition-all duration-200"
                              style={{ width: `${uploadState.progress}%` }}
                            />
                          </div>
                          <p className="mt-2 text-xs text-zinc-400">{uploadState.fileName}</p>
                        </div>
                      ) : null}

                      <input value={form.media_url} onChange={(event) => setForm((current) => ({ ...current, media_url: event.target.value }))} placeholder="Media URL" className="border border-white/10 bg-black px-4 py-3 text-white" />
                      <input value={form.thumbnail_url} onChange={(event) => setForm((current) => ({ ...current, thumbnail_url: event.target.value }))} placeholder="Thumbnail URL" className="border border-white/10 bg-black px-4 py-3 text-white" />
                      
                      <div className="flex gap-2">
                        <input value={form.external_url} onChange={(event) => setForm((current) => ({ ...current, external_url: event.target.value }))} placeholder="External URL (optional)" className="flex-1 border border-white/10 bg-black px-4 py-3 text-white" />
                      </div>
                      
                      <input value={form.tags} onChange={(event) => setForm((current) => ({ ...current, tags: event.target.value }))} placeholder="Tags, comma separated" className="border border-white/10 bg-black px-4 py-3 text-white" />

                      <div className="grid gap-3 md:grid-cols-2">
                        <div className="border border-white/10 bg-zinc-950/40 p-4">
                          <p className="text-xs uppercase tracking-[0.25em] text-purple-300">Section placement</p>
                          <input value={form.sort_order} onChange={(event) => setForm((current) => ({ ...current, sort_order: Number(event.target.value) || 0 }))} type="number" placeholder="Sort order" className="mt-3 w-full border border-white/10 bg-black px-4 py-3 text-white" />
                          <p className="mt-2 text-xs text-zinc-500">Lower numbers appear earlier in the portfolio.</p>
                        </div>
                        <div className="border border-white/10 bg-zinc-950/40 p-4 text-sm text-zinc-300">
                          <label className="flex items-center gap-3">
                            <input type="checkbox" checked={form.is_featured} onChange={(event) => setForm((current) => ({ ...current, is_featured: event.target.checked }))} />
                            Feature this item
                          </label>
                          <label className="mt-3 flex items-center gap-3">
                            <input type="checkbox" checked={form.is_published} onChange={(event) => setForm((current) => ({ ...current, is_published: event.target.checked }))} />
                            Publish on live site
                          </label>
                        </div>
                      </div>

                      {requiresUpload ? (
                        <p className="text-sm text-amber-300">Upload the main media file or add an external media link before saving this item.</p>
                      ) : null}

                      <button
                        onClick={() => handleAction(async () => {
                          const message = await onSaveItem(form);
                          resetForm();
                          return message;
                        })}
                        disabled={isSubmitting || requiresUpload}
                        className="inline-flex items-center justify-center gap-2 bg-white px-5 py-3 text-sm font-semibold text-black disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-300"
                      >
                        <Plus className="h-4 w-4" />
                        {form.id ? "Save Changes" : "Add Item"}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <PreviewCard form={form} />
                    <div className="border border-white/10 bg-zinc-950/50 p-4 text-sm text-zinc-400">
                      <p className="font-semibold text-white">Before you save</p>
                      <ul className="mt-3 space-y-2">
                        <li>• Drag files directly into the upload zones</li>
                        <li>• Use Featured plus a low order number for top placement</li>
                        <li>• Publish only when the preview looks right</li>
                        <li>• Add a thumbnail and a link (store, download or demo page) so the product card has somewhere to go</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="border border-white/10 bg-zinc-950/50 p-6">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="text-xl font-semibold text-white">Products</h2>
                    <span className="text-sm text-zinc-500">Games, plugins and apps</span>
                  </div>

                  <div className="space-y-3">
                    {sortedItems.filter(item => item.content_type !== "website").length === 0 ? (
                      <div className="border border-dashed border-white/10 p-5 text-sm text-zinc-500">No products yet.</div>
                    ) : (
                      sortedItems.filter(item => item.content_type !== "website").map((item) => (
                        <article key={item.id} className="border border-white/10 bg-black/30 p-4">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-xs uppercase tracking-[0.25em] text-purple-300">{item.content_type}</p>
                                {item.is_featured ? <span className="bg-purple-500/10 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-purple-300">Featured</span> : null}
                              </div>
                              <h3 className="mt-1 text-lg font-semibold text-white">{item.title}</h3>
                              <p className="mt-2 text-sm text-zinc-400">{item.description}</p>
                              <p className="mt-2 text-xs text-zinc-500">Order {item.sort_order}</p>
                            </div>
                            <span className={`px-2 py-1 text-xs ${item.is_published ? "bg-emerald-500/15 text-emerald-300" : "bg-zinc-800 text-zinc-400"}`}>
                              {item.is_published ? "Published" : "Draft"}
                            </span>
                          </div>
                          <div className="mt-4 flex flex-wrap gap-2">
                            <button onClick={() => startEditing(item)} className="inline-flex items-center gap-2 border border-white/10 px-3 py-2 text-sm text-white">
                              <Pencil className="h-4 w-4" />
                              Edit
                            </button>
                            <button onClick={() => handleAction(() => quickUpdate(item, { sort_order: Math.max(0, item.sort_order - 1) }))} className="inline-flex items-center gap-2 border border-white/10 px-3 py-2 text-sm text-white">
                              <ArrowUp className="h-4 w-4" />
                              Up
                            </button>
                            <button onClick={() => handleAction(() => quickUpdate(item, { sort_order: item.sort_order + 1 }))} className="inline-flex items-center gap-2 border border-white/10 px-3 py-2 text-sm text-white">
                              <ArrowDown className="h-4 w-4" />
                              Down
                            </button>
                            {renderHomeFeatureToggle("portfolio_item", item.id)}
                            <button onClick={() => handleAction(() => onTogglePublished(item))} className="border border-white/10 px-3 py-2 text-sm text-white">
                              {item.is_published ? "Unpublish" : "Publish"}
                            </button>
                            <button onClick={() => handleAction(() => onDeleteItem(item.id))} className="inline-flex items-center gap-2 border border-rose-500/30 px-3 py-2 text-sm text-rose-300">
                              <Trash2 className="h-4 w-4" />
                              Delete
                            </button>
                          </div>
                        </article>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Tab 2: Website Portfolio */}
            {activeTab === "websites" && (
              <>
                <div className="grid gap-6 2xl:grid-cols-[1.1fr_0.9fr]">
                  <div className="border border-white/10 bg-black/30 p-6">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h2 className="text-xl font-semibold text-white">{form.id ? "Edit Website" : "Create New Website"}</h2>
                      <button onClick={resetForm} className="text-sm text-zinc-400 hover:text-white">Reset</button>
                    </div>

                    <div className="grid gap-3">
                      <input value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} placeholder="Website Title" className="border border-white/10 bg-black px-4 py-3 text-white font-medium" />
                      <textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} placeholder="Description / Summary" rows={3} className="border border-white/10 bg-black px-4 py-3 text-white" />

                      {/* Website Logo and Thumbnail Upload Zones */}
                      <div className="grid gap-3 md:grid-cols-2">
                        {renderUploadZone("logo", "Logo Image (Overlay)", "Upload logo for details modal.", form.logo_url, "image/*")}
                        {renderUploadZone("thumbnail", "Cover Thumbnail", "Upload card background image.", form.thumbnail_url, "image/*")}
                      </div>

                      {uploadState ? (
                        <div className="border border-purple-500/30 bg-purple-500/10 p-4">
                          <div className="flex items-center justify-between gap-3 text-sm">
                            <p className="font-medium text-white">
                              {uploadState.variant === "logo" ? "Uploading logo" : "Uploading thumbnail"}
                            </p>
                            <span className="text-purple-300">{uploadState.progress}%</span>
                          </div>
                          <div className="mt-3 h-2 overflow-hidden bg-zinc-900">
                            <div
                              className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-400 transition-all duration-200"
                              style={{ width: `${uploadState.progress}%` }}
                            />
                          </div>
                          <p className="mt-2 text-xs text-zinc-400">{uploadState.fileName}</p>
                        </div>
                      ) : null}

                      <div className="flex gap-2">
                        <input value={form.external_url} onChange={(event) => setForm((current) => ({ ...current, external_url: event.target.value }))} placeholder="External Live URL (e.g. https://my-site.vercel.app/)" className="flex-1 border border-white/10 bg-black px-4 py-3 text-white" />
                        <button 
                          onClick={fetchMetadata}
                          disabled={isSubmitting || !form.external_url}
                          type="button"
                          className="bg-purple-600/20 text-purple-300 border border-purple-500/30 px-4 py-3 text-sm font-medium transition hover:bg-purple-600/40 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                        >
                          Fetch Metadata
                        </button>
                      </div>

                      <input value={form.logo_url} onChange={(event) => setForm((current) => ({ ...current, logo_url: event.target.value }))} placeholder="Logo URL (manually override)" className="border border-white/10 bg-black px-4 py-3 text-white text-xs" />
                      <input value={form.thumbnail_url} onChange={(event) => setForm((current) => ({ ...current, thumbnail_url: event.target.value }))} placeholder="Thumbnail URL (manually override)" className="border border-white/10 bg-black px-4 py-3 text-white text-xs" />
                      
                      <input value={form.tags} onChange={(event) => setForm((current) => ({ ...current, tags: event.target.value }))} placeholder="Tags (e.g. Next.js, TailWind, E-Commerce)" className="border border-white/10 bg-black px-4 py-3 text-white" />
                      <textarea value={form.case_study} onChange={(event) => setForm((current) => ({ ...current, case_study: event.target.value }))} placeholder="Case Study / Gyaan (paragraphs of text for details modal)" rows={6} className="border border-white/10 bg-black px-4 py-3 text-white font-mono text-sm" />

                      <div className="grid gap-3 md:grid-cols-2">
                        <div className="border border-white/10 bg-zinc-950/40 p-4">
                          <p className="text-xs uppercase tracking-[0.25em] text-purple-300">Section placement</p>
                          <input value={form.sort_order} onChange={(event) => setForm((current) => ({ ...current, sort_order: Number(event.target.value) || 0 }))} type="number" placeholder="Sort order" className="mt-3 w-full border border-white/10 bg-black px-4 py-3 text-white" />
                          <p className="mt-2 text-xs text-zinc-500">Lower numbers appear earlier in the portfolio.</p>
                        </div>
                        <div className="border border-white/10 bg-zinc-950/40 p-4 text-sm text-zinc-300">
                          <label className="flex items-center gap-3">
                            <input type="checkbox" checked={form.is_featured} onChange={(event) => setForm((current) => ({ ...current, is_featured: event.target.checked }))} />
                            Feature this website
                          </label>
                          <label className="mt-3 flex items-center gap-3">
                            <input type="checkbox" checked={form.is_published} onChange={(event) => setForm((current) => ({ ...current, is_published: event.target.checked }))} />
                            Publish on live site
                          </label>
                        </div>
                      </div>

                      {requiresWebsiteLink ? (
                        <p className="text-sm text-amber-300">Add the website external URL before saving this website.</p>
                      ) : null}

                      <button
                        onClick={() => handleAction(async () => {
                          const message = await onSaveItem(form);
                          resetForm();
                          return message;
                        })}
                        disabled={isSubmitting || requiresWebsiteLink}
                        className="inline-flex items-center justify-center gap-2 bg-white px-5 py-3 text-sm font-semibold text-black disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-300"
                      >
                        <Plus className="h-4 w-4" />
                        {form.id ? "Save Changes" : "Add Website"}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <PreviewCard form={form} />
                    <div className="border border-white/10 bg-zinc-950/50 p-4 text-sm text-zinc-400">
                      <p className="font-semibold text-white">Website preview options</p>
                      <ul className="mt-3 space-y-2">
                        <li>• Paste a link and click **Fetch Metadata** to fetch Title/Description/Thumbnail automatically!</li>
                        <li>• Drag and drop logo and cover images directly.</li>
                        <li>• Input tags and case study paragraphs to enrich details modal.</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="border border-white/10 bg-zinc-950/50 p-6">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="text-xl font-semibold text-white">Web Showcase Library</h2>
                    <span className="text-sm text-zinc-500">Website items</span>
                  </div>

                  <div className="space-y-3">
                    {sortedItems.filter(item => item.content_type === "website").length === 0 ? (
                      <div className="border border-dashed border-white/10 p-5 text-sm text-zinc-500">No websites added yet.</div>
                    ) : (
                      sortedItems.filter(item => item.content_type === "website").map((item) => (
                        <article key={item.id} className="border border-white/10 bg-black/30 p-4">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-xs uppercase tracking-[0.25em] text-purple-300">{item.content_type}</p>
                                {item.is_featured ? <span className="bg-purple-500/10 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-purple-300">Featured</span> : null}
                              </div>
                              <h3 className="mt-1 text-lg font-semibold text-white">{item.title}</h3>
                              <p className="mt-2 text-sm text-zinc-400">{item.description}</p>
                              <p className="mt-2 text-xs text-zinc-500">Order {item.sort_order}</p>
                            </div>
                            <span className={`px-2 py-1 text-xs ${item.is_published ? "bg-emerald-500/15 text-emerald-300" : "bg-zinc-800 text-zinc-400"}`}>
                              {item.is_published ? "Published" : "Draft"}
                            </span>
                          </div>
                          <div className="mt-4 flex flex-wrap gap-2">
                            <button onClick={() => startEditing(item)} className="inline-flex items-center gap-2 border border-white/10 px-3 py-2 text-sm text-white">
                              <Pencil className="h-4 w-4" />
                              Edit
                            </button>
                            <button onClick={() => handleAction(() => quickUpdate(item, { sort_order: Math.max(0, item.sort_order - 1) }))} className="inline-flex items-center gap-2 border border-white/10 px-3 py-2 text-sm text-white">
                              <ArrowUp className="h-4 w-4" />
                              Up
                            </button>
                            <button onClick={() => handleAction(() => quickUpdate(item, { sort_order: item.sort_order + 1 }))} className="inline-flex items-center gap-2 border border-white/10 px-3 py-2 text-sm text-white">
                              <ArrowDown className="h-4 w-4" />
                              Down
                            </button>
                            {renderHomeFeatureToggle("portfolio_item", item.id)}
                            <button onClick={() => handleAction(() => quickUpdate(item, { is_featured: !item.is_featured }))} className="border border-white/10 px-3 py-2 text-sm text-white">
                              {item.is_featured ? "Unpin from top" : "Pin to top of Web Dev"}
                            </button>
                            <button onClick={() => handleAction(() => onTogglePublished(item))} className="border border-white/10 px-3 py-2 text-sm text-white">
                              {item.is_published ? "Unpublish" : "Publish"}
                            </button>
                            <button onClick={() => handleAction(() => onDeleteItem(item.id))} className="inline-flex items-center gap-2 border border-rose-500/30 px-3 py-2 text-sm text-rose-300">
                              <Trash2 className="h-4 w-4" />
                              Delete
                            </button>
                          </div>
                        </article>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Featured items: home page hero carousel (arrange only) */}
            {activeTab === "project-pages" && (
              <AIProjectsAdminTab
                projects={aiProjects}
                onSave={onSaveAIProject}
                onDelete={onDeleteAIProject}
                onUploadImage={(file, onProgress) => onUploadFile(file, "image", "thumbnail", onProgress)}
              />
            )}

            {activeTab === "featured" && (
              <div className="border border-white/10 bg-zinc-950/50 p-6">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-semibold text-white">Featured (Home page hero)</h2>
                  <p className="text-xs text-zinc-500">Slides rotate in this order.</p>
                </div>
                <p className="mb-6 text-sm text-zinc-400">
                  Use <span className="text-purple-300">Feature on home</span> in the AI Dubbing Showcase, AI Film Showcase or Website Portfolio tabs to add items. Here you set the order, the one-line logline and an optional slide image.
                </p>

                <input
                  ref={featuredImageInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    const target = sortedFeatured.find((entry) => entry.id === featuredUploadTarget);
                    if (file && target) {
                      void uploadFeaturedImage(target, file);
                    }
                  }}
                />

                <div className="space-y-3">
                  {sortedFeatured.length === 0 ? (
                    <div className="border border-dashed border-white/10 p-5 text-sm text-zinc-500">
                      Nothing featured yet. The home page shows built-in defaults until you feature something.
                    </div>
                  ) : (
                    sortedFeatured.map((item, index) => {
                      const source = findFeaturedSource(item, siteVideos, items);
                      const draft = getFeaturedDraft(item);
                      const isDirty = Boolean(featuredDrafts[item.id]);
                      const preview = draft.image_url || (source ? getSourceImages(source)[0] : undefined);
                      return (
                        <article key={item.id} className="flex flex-wrap gap-4 border border-white/10 bg-black/30 p-4">
                          {preview ? <img src={preview} alt="" className="h-24 w-40 object-cover" /> : <div className="h-24 w-40 bg-zinc-900" />}
                          <div className="min-w-0 flex-1 space-y-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs text-zinc-500">#{index + 1}</span>
                              {source ? (
                                <span className="bg-purple-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-purple-300">{getSourceBadge(source)}</span>
                              ) : (
                                <span className="bg-rose-500/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.2em] text-rose-300">Item missing</span>
                              )}
                              {item.is_published ? null : <span className="bg-zinc-700/50 px-2 py-0.5 text-[10px] uppercase tracking-[0.2em] text-zinc-300">Hidden</span>}
                            </div>
                            <h3 className="text-lg font-semibold text-white">{source ? getSourceTitle(source) : "This item was deleted. Remove it."}</h3>

                            <div>
                              <label className="mb-1 block text-xs uppercase tracking-[0.2em] text-zinc-500">Logline (one line shown on the slide)</label>
                              <input
                                value={draft.blurb}
                                maxLength={160}
                                onChange={(event) => updateFeaturedDraft(item, { blurb: event.target.value })}
                                placeholder="e.g. A royal city reimagined as an AI-generated epic."
                                className="w-full border border-white/10 bg-black px-4 py-3 text-sm text-white"
                              />
                            </div>

                            <div>
                              <label className="mb-1 block text-xs uppercase tracking-[0.2em] text-zinc-500">Slide image (optional, overrides the thumbnail)</label>
                              <div className="flex flex-wrap gap-2">
                                <input
                                  value={draft.image_url}
                                  onChange={(event) => updateFeaturedDraft(item, { image_url: event.target.value })}
                                  placeholder="Leave empty to use the item's thumbnail"
                                  className="min-w-0 flex-1 border border-white/10 bg-black px-4 py-2 text-sm text-white"
                                />
                                <button
                                  type="button"
                                  disabled={isSubmitting}
                                  onClick={() => {
                                    setFeaturedUploadTarget(item.id);
                                    featuredImageInputRef.current?.click();
                                  }}
                                  className="inline-flex items-center gap-2 border border-white/10 px-3 py-2 text-sm text-white disabled:opacity-40"
                                >
                                  <Upload className="h-4 w-4" />
                                  Upload
                                </button>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                              <button
                                disabled={!isDirty || isSubmitting}
                                onClick={() => handleAction(() => saveFeaturedDraft(item))}
                                className="bg-white px-4 py-2 text-sm font-semibold text-black disabled:bg-zinc-700 disabled:text-zinc-300"
                              >
                                Save
                              </button>
                              <button disabled={index === 0 || isSubmitting} onClick={() => handleAction(() => moveFeatured(item, -1))} className="inline-flex items-center gap-2 border border-white/10 px-3 py-2 text-sm text-white disabled:opacity-40">
                                <ArrowUp className="h-4 w-4" />
                                Up
                              </button>
                              <button disabled={index === sortedFeatured.length - 1 || isSubmitting} onClick={() => handleAction(() => moveFeatured(item, 1))} className="inline-flex items-center gap-2 border border-white/10 px-3 py-2 text-sm text-white disabled:opacity-40">
                                <ArrowDown className="h-4 w-4" />
                                Down
                              </button>
                              <button onClick={() => handleAction(() => onSaveFeaturedItem({ ...toEditableFeatured(item), is_published: !item.is_published }))} className="border border-white/10 px-3 py-2 text-sm text-white">
                                {item.is_published ? "Hide" : "Show"}
                              </button>
                              <button onClick={() => handleAction(() => onDeleteFeaturedItem(item.id))} className="inline-flex items-center gap-2 border border-rose-500/30 px-3 py-2 text-sm text-rose-300">
                                <Trash2 className="h-4 w-4" />
                                Remove from home
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* Tabs 3 & 4: Showcase videos, one tab per public page */}
            {(activeTab === "dubbing-showcase" || activeTab === "film-showcase") && (() => {
              const config = SHOWCASE_SECTIONS[activeTab];
              const sectionVideos = siteVideos
                .filter((video) => video.section === config.section)
                .sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at));
              return (
                <div className="border border-white/10 bg-zinc-950/50 p-6">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="text-xl font-semibold text-white">{config.label}</h2>
                    <p className="text-xs text-zinc-500">{config.blurb}</p>
                  </div>

                  <div className="grid gap-3">
                    <input value={siteVideoForm.title} onChange={(event) => setSiteVideoForm((current) => ({ ...current, title: event.target.value }))} placeholder="Video Title" className="border border-white/10 bg-black px-4 py-3 text-white font-medium" />
                    <textarea value={siteVideoForm.description} onChange={(event) => setSiteVideoForm((current) => ({ ...current, description: event.target.value }))} placeholder="Description (optional)" rows={2} className="border border-white/10 bg-black px-4 py-3 text-white" />

                    <div className="border border-white/10 bg-zinc-950/40 p-4">
                      <label className="block text-sm font-medium text-white mb-2">YouTube URL</label>
                      <input
                        value={siteVideoForm.video_url}
                        onChange={(event) => setSiteVideoForm((current) => ({ ...current, video_url: event.target.value }))}
                        placeholder="https://youtu.be/E8hBNvyR8p0"
                        className="w-full border border-white/10 bg-black px-4 py-3 text-white text-sm"
                      />
                      <p className="mt-2 text-xs text-zinc-400">
                        Paste any YouTube link. This video will appear on the {config.page} only.
                      </p>
                    </div>

                    <div className="border border-white/10 bg-zinc-950/40 p-4">
                      <label className="block text-sm font-medium text-white mb-2">Thumbnail (optional, otherwise the YouTube thumbnail is used)</label>
                      <div className="flex flex-wrap gap-2">
                        <input
                          value={siteVideoForm.thumbnail_url}
                          onChange={(event) => setSiteVideoForm((current) => ({ ...current, thumbnail_url: event.target.value }))}
                          placeholder="https://... or upload"
                          className="min-w-0 flex-1 border border-white/10 bg-black px-4 py-3 text-white text-sm"
                        />
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => siteThumbnailInputRef.current?.click()}
                          className="inline-flex items-center gap-2 border border-white/10 px-4 py-3 text-sm text-white disabled:opacity-40"
                        >
                          <Upload className="h-4 w-4" />
                          Upload
                        </button>
                        <input
                          ref={siteThumbnailInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            event.target.value = "";
                            void handleSiteVideoUpload(file, "thumbnail");
                          }}
                        />
                      </div>
                      {siteVideoForm.thumbnail_url ? <img src={siteVideoForm.thumbnail_url} alt="" className="mt-3 h-28 w-48 object-cover" /> : null}
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() => handleAction(async () => {
                          const message = await onSaveSiteVideo({ ...siteVideoForm, section: config.section });
                          setSiteVideoForm({ ...emptySiteVideo, section: config.section });
                          return message;
                        })}
                        disabled={isSubmitting || !siteVideoForm.video_url}
                        className="inline-flex items-center justify-center gap-2 bg-white px-5 py-3 text-sm font-semibold text-black disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-300"
                      >
                        <Plus className="h-4 w-4" />
                        {siteVideoForm.id ? "Update Video" : "Add Video"}
                      </button>
                      {siteVideoForm.id ? (
                        <button
                          onClick={() => setSiteVideoForm({ ...emptySiteVideo, section: config.section })}
                          className="border border-white/10 px-5 py-3 text-sm text-zinc-300 hover:text-white"
                        >
                          Cancel edit
                        </button>
                      ) : null}
                    </div>
                  </div>

                  <div className="mt-6 space-y-3">
                    <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">{sectionVideos.length} on the {config.page}</p>
                    {sectionVideos.length === 0 ? (
                      <div className="border border-dashed border-white/10 p-5 text-sm text-zinc-500">No videos in this section yet.</div>
                    ) : (
                      sectionVideos.map((video, index) => (
                        <article key={video.id} className="border border-white/10 bg-black/30 p-4">
                          <div className="flex flex-wrap gap-4">
                            <img src={video.thumbnail_url || getSourceImages({ kind: "site_video", video })[1] || ""} alt="" className="h-20 w-32 object-cover" />
                            <div className="min-w-0 flex-1">
                            <span className="text-xs text-zinc-500">#{index + 1}</span>
                            <h3 className="text-lg font-semibold text-white">{video.title || "Untitled"}</h3>
                            {video.description ? <p className="mt-2 text-sm text-zinc-400">{video.description}</p> : null}
                            <p className="mt-2 text-xs text-zinc-500 truncate">{video.video_url}</p>
                            </div>
                          </div>
                          <div className="mt-4 flex flex-wrap gap-2">
                            <button onClick={() => startEditingSiteVideo(video)} className="inline-flex items-center gap-2 border border-white/10 px-3 py-2 text-sm text-white">
                              <Pencil className="h-4 w-4" />
                              Edit
                            </button>
                            <button disabled={index === 0 || isSubmitting} onClick={() => handleAction(() => moveSiteVideo(video, -1))} className="inline-flex items-center gap-2 border border-white/10 px-3 py-2 text-sm text-white disabled:opacity-40">
                              <ArrowUp className="h-4 w-4" />
                              Up
                            </button>
                            <button disabled={index === sectionVideos.length - 1 || isSubmitting} onClick={() => handleAction(() => moveSiteVideo(video, 1))} className="inline-flex items-center gap-2 border border-white/10 px-3 py-2 text-sm text-white disabled:opacity-40">
                              <ArrowDown className="h-4 w-4" />
                              Down
                            </button>
                            {renderHomeFeatureToggle("site_video", video.id)}
                            <button onClick={() => handleAction(() => onDeleteSiteVideo(video.id))} className="inline-flex items-center gap-2 border border-rose-500/30 px-3 py-2 text-sm text-rose-300">
                              <Trash2 className="h-4 w-4" />
                              Delete
                            </button>
                          </div>
                        </article>
                      ))
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {status ? <p className="mt-6 text-sm text-zinc-300">{status}</p> : null}
      </div>
    </section>
  );
}
