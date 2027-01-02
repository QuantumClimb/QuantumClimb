import { youTubeThumbnails } from "./featured";
import { extractYouTubeVideoId } from "./supabase";

export type AIProjectStep = {
  title: string;
  text: string;
  /** Optional frame / still for this step (path under /public). */
  image?: string;
};

export type ProjectVideo = { url: string; title: string };
/** Software made for a project, shown with pictures and an optional link. */
export type ProjectApp = { name: string; text: string; url: string; images: string[] };
/** A festival selection or award. Laurel and certificate are uploaded in admin. */
export type ProjectAward = { event: string; year: string; result: string; category: string; laurel: string; certificate: string };
export type ProjectStatus = "ongoing" | "completed";

export type AIProject = {
  status: ProjectStatus;
  /** Further videos and episodes, besides the main one. YouTube links; /shorts/ links show upright. */
  videos: ProjectVideo[];
  apps: ProjectApp[];
  awards: ProjectAward[];
  /** Database id (absent for built-in defaults and unsaved projects). */
  id?: string;
  sortOrder?: number;
  /** URL slug: /projects/<slug> */
  slug: string;
  /** The on/off toggle. Only enabled projects get a page and a card on the AI Video page. */
  enabled: boolean;
  title: string;
  tagline: string;
  /** Short line under the title, e.g. "AI Short Film · 3:20 · 2026". */
  meta: string[];
  /** YouTube watch / youtu.be URL. Also used to match the video on the AI Video page. */
  videoUrl: string;
  /** Optional hero / poster image (path under /public). Falls back to the YouTube thumbnail. */
  heroImage?: string;
  logline: string;
  /** Paragraphs. */
  synopsis: string[];
  /** "How we made it": rendered as a numbered pipeline. Empty = section hidden. */
  process: AIProjectStep[];
  /** Tools and craft chips. Empty = section hidden. */
  tools: string[];
  /** Stills / concept art / behind-the-scenes (paths under /public). Empty = section hidden. */
  gallery: string[];
  /** Key facts, e.g. runtime, shots, turnaround. Empty = section hidden. */
  facts: { label: string; value: string }[];
  /** Public credits. Empty = section hidden. */
  credits: { role: string; name: string }[];
  /** <meta description> for the page. */
  seoDescription: string;
};

/** Built-in copy, used only when the database is not configured or cannot be read. */
export const DEFAULT_AI_PROJECTS: AIProject[] = [
  {
    slug: "maharaja-city",
    status: "ongoing",
    videos: [],
    apps: [],
    awards: [],
    enabled: true,
    title: "Maharaja City",
    tagline: "An original futuristic superhero series set in the city of 2047.",
    meta: ["Animated Short", "Sci-Fi / Superhero", "6:57", "2026"],
    videoUrl: "https://youtu.be/SsriMnaU4nE",
    logline: "An original animated sci-fi superhero universe where the city itself is a central character.",
    synopsis: [
      "MAHARAJA CITY is an original futuristic animated science-fiction and superhero series set in a futuristic city in 2047. The project involved developing an original fictional universe, with the city itself serving as a central character. Development included concept creation, world-building, character design, environment design and a distinctive visual identity inspired by 1990s Cartoon Network animation.",
      "Original characters, including Mahavir, King Peacock, Funkey Pandey and Kaala Jaadugar, were developed alongside futuristic cityscapes, hover vehicles, props and environments. Character reference sheets and visual guides ensured consistency throughout production.",
      "MAHARAJA CITY demonstrates an end-to-end AI-assisted filmmaking pipeline, combining original human-led storytelling and creative direction with generative AI technologies and professional post-production to deliver an original animated property.",
    ],
    process: [
      {
        title: "Concept & world-building",
        text: "An original fictional universe set in 2047, with the city as a central character and a visual identity inspired by 1990s Cartoon Network animation.",
      },
      {
        title: "Characters & environments",
        text: "Original characters (Mahavir, King Peacock, Funkey Pandey, Kaala Jaadugar), futuristic cityscapes, hover vehicles and props. Character reference sheets and visual guides kept everything consistent across shots.",
      },
      {
        title: "Story & shot planning",
        text: "Original storytelling, screenplay and dialogue, followed by storyboards and detailed cinematic shot breakdowns.",
      },
      {
        title: "Generation",
        text: "AI image-generation tools supported visual development. Minimax H3 and Seedance generated the animated sequences.",
      },
      {
        title: "Dialogue",
        text: "Minimax H3 supported dialogue generation, and ElevenLabs was used for the dialogue voices.",
      },
      {
        title: "Post-production",
        text: "Assembled and refined in Adobe Premiere Pro and After Effects. Human-led editing, compositing, transitions, sound design, synchronisation and final finishing.",
      },
    ],
    tools: ["Minimax H3", "Seedance", "ElevenLabs", "AI image generation", "Adobe Premiere Pro", "Adobe After Effects"],
    gallery: [],
    facts: [
      { label: "Runtime", value: "6 min 57 sec" },
      { label: "Completed", value: "26 Nov 2026" },
      { label: "Genre", value: "Action / Adventure, Superhero" },
      { label: "Country", value: "India" },
      { label: "Language", value: "English" },
      { label: "Format", value: "16:9, Colour" },
      { label: "Production", value: "Gen AI: Minimax H3 / Seedance 2.5" },
    ],
    credits: [],
    seoDescription: "MAHARAJA CITY: an original animated sci-fi superhero short set in 2047, made with an end-to-end AI-assisted pipeline by Quantum Climb.",
  },
];

export function getAIProject(slug: string | null | undefined, projects: AIProject[]): AIProject | undefined {
  return projects.find((project) => project.enabled && project.slug === slug);
}

/** The enabled project (if any) that shows this YouTube video. */
export function findAIProjectForVideo(videoUrl: string | null | undefined, projects: AIProject[]): AIProject | undefined {
  const id = videoUrl ? extractYouTubeVideoId(videoUrl) : null;
  if (!id) return undefined;
  return projects.find(
    (project) => project.enabled && [project.videoUrl, ...project.videos.map((v) => v.url)].some((url) => extractYouTubeVideoId(url) === id),
  );
}

export function aiProjectPath(slug: string): string {
  return `/projects/${slug}`;
}

/** Ongoing projects first; otherwise the order set in admin. */
export function listedAIProjects(projects: AIProject[]): AIProject[] {
  return projects.filter((p) => p.enabled).sort((a, b) => Number(b.status === "ongoing") - Number(a.status === "ongoing"));
}

export function aiProjectHeroImages(project: AIProject): string[] {
  return [...(project.heroImage ? [project.heroImage] : []), ...youTubeThumbnails(project.videoUrl)];
}

/** Slug from the current /projects/<slug> URL, or null when not on a project path. */
export function getAIProjectSlugFromLocation(): string | null {
  if (globalThis.window === undefined) return null;
  const match = /^\/projects\/([^/]+)\/?$/i.exec(globalThis.location.pathname);
  return match ? match[1].toLowerCase() : null;
}

/** Row shape of public.ai_projects. */
export type AIProjectRow = {
  id: string;
  slug: string;
  enabled: boolean;
  title: string;
  tagline: string;
  meta: string[];
  video_url: string;
  hero_image: string | null;
  logline: string;
  synopsis: string[];
  process: AIProjectStep[];
  tools: string[];
  gallery: string[];
  facts: { label: string; value: string }[];
  credits: { role: string; name: string }[];
  seo_description: string;
  sort_order: number;
  status?: string;
  videos?: ProjectVideo[];
  apps?: ProjectApp[];
  awards?: ProjectAward[];
};

const asArray = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

export function aiProjectFromRow(row: AIProjectRow): AIProject {
  return {
    id: row.id,
    sortOrder: row.sort_order,
    slug: row.slug,
    enabled: row.enabled,
    title: row.title,
    tagline: row.tagline ?? "",
    meta: asArray<string>(row.meta),
    videoUrl: row.video_url ?? "",
    heroImage: row.hero_image || undefined,
    logline: row.logline ?? "",
    synopsis: asArray<string>(row.synopsis),
    process: asArray<AIProjectStep>(row.process),
    tools: asArray<string>(row.tools),
    gallery: asArray<string>(row.gallery),
    facts: asArray<{ label: string; value: string }>(row.facts),
    credits: asArray<{ role: string; name: string }>(row.credits),
    seoDescription: row.seo_description ?? "",
    status: row.status === "ongoing" ? "ongoing" : "completed",
    videos: asArray<ProjectVideo>(row.videos),
    awards: asArray<ProjectAward>(row.awards),
    apps: asArray<ProjectApp>(row.apps).map((app) => ({ ...app, images: asArray<string>(app.images) })),
  };
}

export function aiProjectToRow(project: AIProject): Omit<AIProjectRow, "id"> {
  return {
    slug: project.slug,
    enabled: project.enabled,
    title: project.title.trim(),
    tagline: project.tagline.trim(),
    meta: project.meta,
    video_url: project.videoUrl.trim(),
    hero_image: project.heroImage?.trim() || null,
    logline: project.logline.trim(),
    synopsis: project.synopsis,
    process: project.process,
    tools: project.tools,
    gallery: project.gallery,
    facts: project.facts,
    credits: project.credits,
    seo_description: project.seoDescription.trim(),
    sort_order: project.sortOrder ?? 0,
    status: project.status,
    videos: project.videos,
    apps: project.apps,
    awards: project.awards,
  };
}

export const EMPTY_AI_PROJECT: AIProject = {
  slug: "",
  status: "ongoing",
  videos: [],
  apps: [],
  awards: [],
  enabled: false,
  title: "",
  tagline: "",
  meta: [],
  videoUrl: "",
  logline: "",
  synopsis: [],
  process: [],
  tools: [],
  gallery: [],
  facts: [],
  credits: [],
  seoDescription: "",
};
