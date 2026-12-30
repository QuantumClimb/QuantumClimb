import type { SiteVideo } from "../lib/supabase";
import { aiProjectHeroImages, aiProjectPath, findAIProjectForVideo, listedAIProjects, type AIProject } from "../lib/aiProjects";
import { FallbackImage } from "../components/FallbackImage";
import { ServiceHero } from "../components/ServiceHero";
import { VideoGrid } from "../components/VideoGrid";

const FALLBACK_AI_VIDEOS: SiteVideo[] = [
  {
    id: "fallback-ai-1",
    section: "ai_video",
    video_url: "https://youtu.be/Xd6rmbOdbtM",
    thumbnail_url: null,
    title: "The Man They Forgot",
    description: "A compelling generative cinematic narrative exploring memory, isolation, and identity. Demonstrates high-fidelity character consistency and emotive rendering.",
    sort_order: 10,
    created_at: "2026-08-21T06:30:00Z",
    updated_at: "2026-08-21T06:30:00Z"
  },
  {
    id: "fallback-ai-2",
    section: "ai_video",
    video_url: "https://youtu.be/c04guCARiAw",
    thumbnail_url: null,
    title: "Magnificent Trillionaire Trailer",
    description: "High-octane stylized movie trailer showing rich environment design, dynamic lighting, and cinematic camera movements generated entirely by AI.",
    sort_order: 20,
    created_at: "2026-08-21T06:30:00Z",
    updated_at: "2026-08-21T06:30:00Z"
  },
  {
    id: "fallback-ai-3",
    section: "ai_video",
    video_url: "https://youtu.be/HaGDECVjp3Q",
    thumbnail_url: null,
    title: "FlameBorne Trailer",
    description: "Epic dark fantasy teaser trailer showcasing advanced physics simulations, creature generation, and atmospheric VFX rendering.",
    sort_order: 30,
    created_at: "2026-08-21T06:30:00Z",
    updated_at: "2026-08-21T06:30:00Z"
  },
  {
    id: "fallback-ai-4",
    section: "ai_video",
    video_url: "https://youtu.be/NnY0NHpf2tw",
    thumbnail_url: null,
    title: "Chumpa Family Ep1",
    description: "A charming, highly consistent AI-generated animated pilot. Highlights character expression, narrative pacing, and seamless scene transitions.",
    sort_order: 40,
    created_at: "2026-08-21T06:30:00Z",
    updated_at: "2026-08-21T06:30:00Z"
  },
  {
    id: "fallback-ai-5",
    section: "ai_video",
    video_url: "https://youtu.be/NjEWUsSJtoE",
    thumbnail_url: null,
    title: "Pause for Tea TVC",
    description: "A sleek, photorealistic television commercial demonstration showcasing fluid simulations, premium product aesthetics, and high-fidelity food rendering.",
    sort_order: 50,
    created_at: "2026-08-21T06:30:00Z",
    updated_at: "2026-08-21T06:30:00Z"
  },
  {
    id: "fallback-ai-6",
    section: "ai_video",
    video_url: "https://youtu.be/Ny8IhqV5lCk",
    thumbnail_url: null,
    title: "WilQ AI",
    description: "Sci-Fi conceptual showcase displaying abstract architectural generation, hyper-futuristic UI overlays, and complex mechanical animations.",
    sort_order: 60,
    created_at: "2026-08-21T06:30:00Z",
    updated_at: "2026-08-21T06:30:00Z"
  },
  {
    id: "fallback-ai-7",
    section: "ai_video",
    video_url: "https://youtu.be/MY8x6D3vypI",
    thumbnail_url: null,
    title: "River Raft B2B",
    description: "Corporate B2B visualization displaying realistic water dynamics, outdoor lighting adaptation, and human action synthesis.",
    sort_order: 70,
    created_at: "2026-08-21T06:30:00Z",
    updated_at: "2026-08-21T06:30:00Z"
  },
  {
    id: "fallback-ai-8",
    section: "ai_video",
    video_url: "https://youtu.be/VwwqaBtVogc",
    thumbnail_url: null,
    title: "Pet's Day Out",
    description: "A heartwarming, stylized family animation test showcasing fur rendering, complex animal movements, and expressive character acting.",
    sort_order: 80,
    created_at: "2026-08-21T06:30:00Z",
    updated_at: "2026-08-21T06:30:00Z"
  }
];

type AIVideoPageProps = Readonly<{
  onOpenContactModal: () => void;
  siteVideos: SiteVideo[];
  aiProjects: AIProject[];
  onNavigatePage?: (page: string, params?: Record<string, string>) => void;
}>;

export function AIVideoPage({ onOpenContactModal, siteVideos, aiProjects, onNavigatePage }: AIVideoPageProps) {
  const aiVideos = siteVideos.filter((v) => v.section === "ai_video");
  // Videos that belong to a project are shown on its page, not again here.
  const displayVideos = (aiVideos.length > 0 ? aiVideos : FALLBACK_AI_VIDEOS).filter((v) => !findAIProjectForVideo(v.video_url, aiProjects));
  const projects = listedAIProjects(aiProjects);

  return (
    <div className="relative overflow-x-hidden bg-[var(--bg-primary)] text-zinc-300">
      <ServiceHero service="ai-video" onStart={onOpenContactModal} />

      {projects.length > 0 ? (
        <section id="projects" className="scroll-mt-24 py-10 md:py-14 border-b border-white/5 bg-black">
          <div className="container mx-auto px-6">
            <div className="max-w-6xl mx-auto space-y-8">
              <h2 className="text-3xl font-medium tracking-tight text-white uppercase">PROJECTS.</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project) => (
                  <a
                    key={project.slug}
                    href={aiProjectPath(project.slug)}
                    onClick={(event) => {
                      if (onNavigatePage) {
                        event.preventDefault();
                        onNavigatePage("ai-project", { slug: project.slug });
                      }
                    }}
                    className="group block border border-white/10 bg-zinc-950/40 hover:border-purple-600/50 transition-colors"
                  >
                    <div className="relative aspect-video overflow-hidden bg-zinc-900">
                      <FallbackImage sources={aiProjectHeroImages(project)} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      {project.status === "ongoing" ? (
                        <span data-theme="dark" className="absolute top-3 left-3 bg-purple-600 px-2 py-1 text-[9px] font-mono font-bold uppercase tracking-widest text-white">
                          Ongoing
                        </span>
                      ) : null}
                    </div>
                    <div className="p-5 space-y-2">
                      <h3 className="text-lg font-semibold text-white tracking-tight">{project.title}</h3>
                      <p className="text-xs text-zinc-500 leading-relaxed line-clamp-2">{project.tagline}</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {displayVideos.length > 0 ? (
      <section id="more-work" className="scroll-mt-24 py-10 md:py-14 border-b border-white/5 bg-black">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto space-y-8">
            <h2 className="text-3xl font-medium tracking-tight text-white uppercase">MORE WORK.</h2>
            <VideoGrid videos={displayVideos.map((v) => ({ id: v.id, url: v.video_url ?? "", title: v.title ?? "Video", thumbnail: v.thumbnail_url }))} />
          </div>
        </div>
      </section>
      ) : null}
    </div>
  );
}
