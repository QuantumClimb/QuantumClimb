import { Reveal } from "../components/Reveal";
import { FeaturedCarousel } from "../components/FeaturedCarousel";
import { DEFAULT_FEATURED_SLIDES, resolveFeaturedSlides, type FeaturedSlide } from "../lib/featured";
import type { FeaturedItem, PortfolioItem, SiteVideo } from "../lib/supabase";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SectionHeader } from "../components/SectionHeader";
import { SERVICES, type ServiceId } from "../lib/services";
import { pageVisibilityKey, useVisibility } from "../lib/visibility";

type HomePageProps = Readonly<{
  onOpenContactModal: () => void;
  onNavigateAIDubbing: () => void;
  onNavigateAIVideo: () => void;
  onNavigateWebDev: () => void;
  featuredItems?: FeaturedItem[];
  siteVideos?: SiteVideo[];
  portfolioItems?: PortfolioItem[];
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
}: HomePageProps) {
  // Featured pointers joined with the real showcase videos / websites; defaults keep the hero filled.
  const resolved = resolveFeaturedSlides(featuredItems, siteVideos, portfolioItems);
  const { visibility } = useVisibility();
  const isShown = (page: string) => {
    const key = pageVisibilityKey(page);
    return !key || visibility[key];
  };
  const slides = (resolved.length > 0 ? resolved : DEFAULT_FEATURED_SLIDES).filter((slide) => isShown(slide.page));

  const openFeatured = (slide: FeaturedSlide) => {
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
      <FeaturedCarousel items={slides} onSelect={openFeatured} />

      {/* 2. SERVICES (id is used by the Contact page) */}
      <section id="what-can-we-build" className="py-16 md:py-24 bg-zinc-950 border-b border-white/5">
        <div className="container mx-auto px-6">
          <SectionHeader eyebrow="SERVICES" title="What we do." centered={false} />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
            {SERVICES.filter((service) => isShown(service.id)).map(({ id, title, description, Icon }, index) => (
              <Reveal key={id} type="fade-up" delay={0.05 * index} className="h-full">
                <button
                  type="button"
                  onClick={serviceActions[id]}
                  className="group w-full h-full flex flex-col items-start text-left bg-black border border-white/10 hover:border-purple-600/50 transition-colors duration-300 p-8 cursor-pointer"
                >
                  <span className="w-10 h-10 rounded-full bg-zinc-900 border border-white/5 flex items-center justify-center mb-6">
                    <Icon className="w-5 h-5 text-purple-400" />
                  </span>
                  <span className="block text-lg font-medium text-white group-hover:text-purple-400 transition-colors tracking-tight uppercase mb-3">
                    {title}
                  </span>
                  <span className="block text-sm text-zinc-500 leading-relaxed mb-6">{description}</span>
                  <span className="mt-auto flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-purple-400">
                    Explore <ArrowUpRight className="w-4 h-4" />
                  </span>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. START A PROJECT CTA */}
      <section className="relative py-16 md:py-32 bg-black overflow-hidden">
        {/* Generative technical grid overlay behind section */}
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(circle at center, rgba(147, 51, 234, 0.15) 0%, transparent 70%)" }}></div>
          <div className="absolute inset-0" style={{ backgroundImage: "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "30px 30px" }}></div>
        </div>

        <div className="container mx-auto px-6 relative z-10 text-center">
          <Reveal type="mask" className="mb-4">
            <span className="inline-block px-3 py-1 bg-purple-600/10 border border-purple-600/20 text-purple-400 text-[10px] font-mono uppercase tracking-[0.3em] font-bold">
              HAVE A PROJECT IN MIND?
            </span>
          </Reveal>
          
          <Reveal type="mask" className="mb-6">
            <h2 className="text-4xl sm:text-5xl md:text-7xl font-medium tracking-tighter text-white leading-tight uppercase">
              Let's <span className="text-zinc-500 italic font-serif">build it.</span>
            </h2>
          </Reveal>
          
          <Reveal type="fade-up" delay={0.2} className="mb-10">
            <p className="text-lg text-zinc-400 max-w-2xl mx-auto font-light leading-relaxed">
              Already built your site? We'll check that it's safe and compliant. Need video or dubbing? Tell us what you're trying to create.
            </p>
          </Reveal>
          
          <Reveal type="fade-up" delay={0.3}>
            <button
              onClick={onOpenContactModal}
              className="px-12 py-5 bg-white text-black font-bold tracking-tight hover:bg-purple-600 hover:text-white transition-all duration-300 uppercase text-xs flex items-center justify-center gap-2 border border-white mx-auto cursor-pointer"
            >
              START A PROJECT <ArrowRight className="w-4 h-4" />
            </button>
          </Reveal>
        </div>
      </section>

    </div>
  );
}
