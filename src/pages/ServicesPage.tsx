import { Reveal } from "../components/Reveal";
import { MediaHero, heroTitleClass } from "../components/MediaHero";
import { FinalCTA } from "../sections/ClosureSections";
import { ArrowRight, ChevronRight } from "lucide-react";
import { SERVICES, type ServiceId } from "../lib/services";
import { useVisibility, type VisibilityKey } from "../lib/visibility";
import { useSiteContent } from "../lib/siteContent";

type ServicesPageProps = Readonly<{
  onOpenContactModal: () => void;
  onNavigateAIDubbing: () => void;
  onNavigateAIVideo: () => void;
  onNavigateWebDev: () => void;
}>;

export function ServicesPage({
  onOpenContactModal,
  onNavigateAIDubbing,
  onNavigateAIVideo,
  onNavigateWebDev,
}: ServicesPageProps) {
  const { content } = useSiteContent();
  const shared = (id: ServiceId) => {
    const { Icon } = SERVICES.find((service) => service.id === id)!;
    const { title, description } = content["home.services"].cards[id];
    return { id, title, description, icon: <Icon className="w-5 h-5 text-purple-400" /> };
  };

  const { visibility } = useVisibility();
  const services = [
    {
      ...shared("ai-video"),
      category: "GENERATIVE VIDEO & VISUAL MEDIA",
      action: onNavigateAIVideo,
      buttonText: "EXPLORE AI VIDEO",
      image: "/images/AI VIDEO1.png",
      tags: ["Cinematic Generation", "Branded Campaigns", "Concept Films", "Visual Synthesis"]
    },
    {
      ...shared("ai-dubbing"),
      category: "VOICE SYNTHESIS & LOCALIZATION",
      action: onNavigateAIDubbing,
      buttonText: "EXPLORE AI DUBBING",
      image: "/images/AI Dubbing -Voice.png",
      tags: ["Voice Cloning", "Lip-Sync Alignment", "Studio Post-Production", "Multilingual Delivery"]
    },
    {
      ...shared("web-dev"),
      category: "SITE SECURITY & CONTENT MANAGEMENT",
      action: onNavigateWebDev,
      buttonText: "EXPLORE SECURITY, CMS & APPS",
      image: "/images/Build a Website CTA..png",
      tags: ["Security Reviews", "Database Setup", "Sign-in Providers", "CMS", "App Development"]
    },
  ];

  return (
    <div className="bg-black min-h-screen text-zinc-300">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-[0.03]">
        <div 
          className="absolute inset-0" 
          style={{ 
            backgroundImage: "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)", 
            backgroundSize: "40px 40px" 
          }} 
        />
      </div>

      <MediaHero media={<img src="/images/Quantum Climb  -Hero Visual.png" alt="" className="w-full h-full object-cover" />}>
        <span className="block text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-purple-400">QUANTUM CLIMB / SERVICES</span>
        <h1 className={heroTitleClass}>
          What we do <span className="text-zinc-500 italic font-serif">for clients.</span>
        </h1>
        <p className="text-base text-zinc-400 leading-relaxed font-light">AI video production, AI dubbing and voice localization, and security, CMS and app development.</p>
      </MediaHero>

      {/* Services List / Gateway Cards */}
      <section className="px-6 sm:px-10 lg:px-12 py-16 sm:py-24 max-w-7xl mx-auto z-10 relative">
        <div className="flex flex-col gap-12 sm:gap-16">
          {services.filter((service) => visibility[service.id as VisibilityKey]).map((service, index) => (
            <Reveal key={service.id} type="fade-up" delay={index * 0.1}>
              <div className="relative border border-white/10 bg-gradient-to-b from-zinc-950/80 to-black p-6 sm:p-10 lg:p-12 group hover:border-purple-500/40 transition-all duration-500 overflow-hidden">
                {/* Subtle top accent bar */}
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-purple-600 via-indigo-500 to-transparent opacity-80" />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  {/* Left Column: Details & Action */}
                  <div className="lg:col-span-7 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-4">
                        <span className="px-2.5 py-1 bg-purple-500/20 text-purple-300 font-mono text-xs font-semibold tracking-wider uppercase border border-purple-500/30">
                          SERVICE {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest">
                          {service.category}
                        </span>
                      </div>

                      <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight uppercase mb-4">
                        {service.title}
                      </h2>

                      <p className="text-zinc-300 text-base sm:text-lg leading-relaxed mb-6 font-light max-w-xl">
                        {service.description}
                      </p>

                      {/* Capabilities pill tags */}
                      <div className="flex flex-wrap gap-2 mb-8">
                        {service.tags.map((tag) => (
                          <span 
                            key={tag} 
                            className="px-3 py-1 bg-zinc-900/80 border border-white/5 text-[11px] font-mono text-zinc-400 uppercase tracking-wider"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <button
                        onClick={service.action}
                        className="inline-flex items-center gap-3 px-8 py-4 bg-white text-black hover:bg-purple-600 hover:text-white font-bold text-xs sm:text-sm tracking-wider uppercase transition-all duration-300 cursor-pointer border border-white hover:border-purple-600"
                      >
                        <span>{service.buttonText}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Right Column: Visual Preview */}
                  <div className="lg:col-span-5">
                    <div 
                      onClick={service.action}
                      className="relative border border-white/10 bg-zinc-950 overflow-hidden aspect-video sm:aspect-[4/3] flex items-center justify-center cursor-pointer group/img"
                    >
                      <img
                        src={service.image}
                        alt={service.title}
                        className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-700"
                      />
                      
                      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between font-mono text-xs text-zinc-300">
                        <span className="px-2 py-0.5 bg-black/80 border border-white/10 flex items-center gap-1.5">
                          {service.icon}
                          <span>QUANTUM CLIMB</span>
                        </span>
                        <span className="text-purple-400 group-hover/img:translate-x-1 transition-transform flex items-center gap-1">
                          VIEW SERVICE <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Closure CTA */}
      <FinalCTA onContactClick={onOpenContactModal} />
    </div>
  );
}
