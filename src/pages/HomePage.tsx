import { useState } from "react";
import { IntroVideo } from "../components/IntroVideo";
import { Reveal } from "../components/Reveal";
import { FeaturedCarousel } from "../components/FeaturedCarousel";
import { findAIProjectForVideo, type AIProject } from "../lib/aiProjects";
import { DEFAULT_FEATURED_SLIDES, resolveFeaturedSlides, type FeaturedSlide } from "../lib/featured";
import { extractYouTubeVideoId, type FeaturedItem, type PortfolioItem, type SiteVideo } from "../lib/supabase";
import { ArrowUpRight } from "lucide-react";
import { SectionHeader } from "../components/SectionHeader";
import { SERVICES, type ServiceId } from "../lib/services";
import { pageVisibilityKey, useVisibility } from "../lib/visibility";
import { useSiteContent } from "../lib/siteContent";

type HomePageProps = Readonly<{
  onOpenContactModal: () => void;
  onNavigateAIDubbing: () => void;
  onNavigateAIVideo: () => void;
  onNavigateWebDev: () => void;
  featuredItems?: FeaturedItem[];
  siteVideos?: SiteVideo[];
  portfolioItems?: PortfolioItem[];
  aiProjects: AIProject[];
  onNavigatePage?: (page: string, params?: Record<string, string>) => void;
}>;

export function HomePage({
  onOpenContactModal,
  onNavigateAIDubbing,
  onNavigateAIVideo,
  onNavigateWebDev,
  featuredItems = [],
  siteVideos = [],
  portfolioItems = [],
  onNavigatePage,
  aiProjects,
}: HomePageProps) {
  // One video at a time, in the banner or the service rows.
  const [playing, setPlaying] = useState<string | null>(null);
  // Featured pointers joined with the real showcase videos / websites; defaults keep the hero filled.
  const resolved = resolveFeaturedSlides(featuredItems, siteVideos, portfolioItems);
  const { visibility } = useVisibility();
  const { content } = useSiteContent();
  const services = content["home.services"];
  const isShown = (page: string) => {
    const key = pageVisibilityKey(page);
    return !key || visibility[key];
  };
  const slides = (resolved.length > 0 ? resolved : DEFAULT_FEATURED_SLIDES).filter((slide) => isShown(slide.page))
    // A slide with no text of its own borrows the project's one-line summary.
    .map((slide) => ({ ...slide, blurb: slide.blurb || (findAIProjectForVideo(slide.videoUrl, aiProjects)?.tagline ?? "") }));

  const openFeatured = (slide: FeaturedSlide) => {
    // A slide for a project's video opens the project page.
    const video = siteVideos.find((entry) => entry.id === slide.params?.video);
    const project = video ? findAIProjectForVideo(video.video_url, aiProjects) : undefined;
    if (project) {
      onNavigatePage?.("ai-project", { slug: project.slug });
      return;
    }
    onNavigatePage?.(slide.page, slide.params);
  };

  const serviceActions: Record<ServiceId, () => void> = {
    "ai-dubbing": onNavigateAIDubbing,
    "ai-video": onNavigateAIVideo,
    "web-dev": onNavigateWebDev,
  };

  return (
    <div className="relative overflow-x-hidden">
      {/* 1. FEATURED HERO CAROUSEL */}
      <FeaturedCarousel items={slides} onSelect={openFeatured} playing={playing} onPlay={setPlaying} />

      {/* 2. SERVICES (id is used by the Contact page) */}
      <section id="what-can-we-build" className="scroll-mt-24 py-16 md:py-24 bg-zinc-950 border-b border-white/5">
        <div className="container mx-auto px-6">
          <SectionHeader eyebrow={services.eyebrow} title={services.title} centered={false} />

          <div className="mt-12 space-y-6">
            {SERVICES.filter((service) => isShown(service.id)).map(({ id, Icon }, index) => {
              const { title, description, image } = services.cards[id];
              // The video saved in admin for the service's page; without one, a picture.
              const url = content["page.videos"][id];
              const videoId = url ? extractYouTubeVideoId(url) : null;
              return (
                <Reveal key={id} type="fade-up" delay={0.05 * index}>
                  <div className="grid lg:grid-cols-2 bg-black border border-white/10 hover:border-purple-600/50 transition-colors duration-300">
                    <div data-theme="dark" className="aspect-video w-full self-center bg-zinc-950 overflow-hidden">
                      {videoId ? (
                        <IntroVideo videoId={videoId} title={title} playing={playing === id} onPlay={() => setPlaying(id)} />
                      ) : (
                        <img src={image || content["page.images"][`${id}.hero`]} alt="" loading="lazy" className="w-full h-full object-cover" />
                      )}
                    </div>
                    <a
                      href={`/services/${id}`}
                      onClick={(event) => {
                        // Let "open in new tab" work as usual.
                        if (event.ctrlKey || event.metaKey || event.shiftKey) return;
                        event.preventDefault();
                        serviceActions[id]();
                      }}
                      className="group w-full min-w-0 flex flex-col items-start justify-center text-left p-6 md:p-10 cursor-pointer"
                    >
                      <span className="w-10 h-10 rounded-full bg-zinc-900 border border-white/5 flex items-center justify-center mb-6">
                        <Icon className="w-5 h-5 text-purple-400" />
                      </span>
                      <span className="block text-lg md:text-2xl font-bold text-white group-hover:text-purple-400 transition-colors tracking-tight uppercase mb-3">
                        {title}
                      </span>
                      <span className="block text-sm text-zinc-500 leading-relaxed mb-6">{description}</span>
                      <span className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-purple-400">
                        Explore <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </a>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

    </div>
  );
}
