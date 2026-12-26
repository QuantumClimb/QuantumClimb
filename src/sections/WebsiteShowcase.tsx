import { useMemo, useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Check, Globe, X, ExternalLink } from "lucide-react";
import { readQueryParam } from "../lib/featured";
import type { PortfolioItem } from "../lib/supabase";
import { findCaseStudyForUrl, type CaseStudy } from "../lib/caseStudies";

type WebsiteShowcaseProps = Readonly<{
  items: PortfolioItem[];
  isLoading: boolean;
  caseStudies: CaseStudy[];
  onOpenCaseStudy?: (slug: string) => void;
}>;

/** Grid of the websites we have built, each opening a detail overlay. */
export function WebsiteShowcase({ items, isLoading, caseStudies, onOpenCaseStudy }: WebsiteShowcaseProps) {
  // Extract and sort database items
  const websites = useMemo(() => {
    return items
      .filter((item) => item.content_type === "website" && item.is_published)
      .sort((left, right) => {
        if (left.is_featured !== right.is_featured) return left.is_featured ? -1 : 1;
        if (left.sort_order !== right.sort_order) return left.sort_order - right.sort_order;
        return new Date(right.created_at).getTime() - new Date(left.created_at).getTime();
      });
  }, [items]);

  const displayWebsites = websites;

  // Track active project categories filter
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  // Track active selected project detail
  const [selectedProject, setSelectedProject] = useState<PortfolioItem | null>(null);

  // ?project=<id> (from the home page featured carousel) opens that project's case study.
  const pendingProjectId = useRef(readQueryParam("project"));
  useEffect(() => {
    if (!pendingProjectId.current) {
      return;
    }
    const project = displayWebsites.find((entry) => entry.id === pendingProjectId.current);
    if (project) {
      pendingProjectId.current = null;
      setSelectedProject(project);
    }
  }, [displayWebsites]);

  useEffect(() => {
    if (selectedProject) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
      document.body.style.height = "100%";
      document.documentElement.style.height = "100%";
    } else {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      document.body.style.height = "";
      document.documentElement.style.height = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      document.body.style.height = "";
      document.documentElement.style.height = "";
    };
  }, [selectedProject]);

  // Filter tabs come from the tags actually used on published projects.
  const categories = useMemo(() => {
    const tags = new Set<string>();
    for (const item of displayWebsites) for (const tag of item.tags) if (tag.trim()) tags.add(tag.trim().toUpperCase());
    return ["ALL", ...Array.from(tags).sort()];
  }, [displayWebsites]);

  // Filter project grid
  const filteredWebsites = useMemo(() => {
    if (activeCategory === "ALL") return displayWebsites;
    return displayWebsites.filter((item) => {
      // Map category tab string to tags
      const currentTag = activeCategory.toLowerCase();
      return item.tags.some(tag => tag.toLowerCase().includes(currentTag) || currentTag.includes(tag.toLowerCase()));
    });
  }, [displayWebsites, activeCategory]);

  // Dynamic layout grid spacing classes generator (SMALL | SMALL | LARGE pattern)
  const getGridSpanClass = (index: number) => {
    const pattern = index % 9;
    if (pattern === 2) {
      // LARGE card
      return "lg:col-span-6 md:col-span-12 col-span-12";
    }
    if (pattern === 3) {
      // LARGE card (Row 2 first item)
      return "lg:col-span-6 md:col-span-12 col-span-12";
    }
    if (pattern === 7) {
      // LARGE card (Row 3 second item)
      return "lg:col-span-6 md:col-span-12 col-span-12";
    }
    // SMALL card
    return "lg:col-span-3 md:col-span-6 col-span-12";
  };

  const getAspectClass = (index: number) => {
    const pattern = index % 9;
    if (pattern === 2 || pattern === 3 || pattern === 7) {
      return "aspect-[21/10]";
    }
    return "aspect-[16/10]";
  };

  const getProjectTag = (project: PortfolioItem) => {
    return project.tags[0] ?? "Digital Platform";
  };

  const getClientName = (project: PortfolioItem) => {
    return (project.metadata?.client as string) || "";
  };

  const getYear = (project: PortfolioItem) => {
    return (project.metadata?.year as string) || "";
  };

  const getFeatures = (project: PortfolioItem) => {
    const value = project.metadata?.features;
    return Array.isArray(value) ? (value as string[]) : [];
  };

  const getTechnology = (project: PortfolioItem) => {
    const value = project.metadata?.technology;
    return Array.isArray(value) ? (value as string[]) : [];
  };

  const getCaseStudy = (project: PortfolioItem) => {
    return (project.metadata?.case_study as string) || project.description || "";
  };

  return (
    <>
      {/* 03 & 04 & 05 & 06 — PROJECT PORTFOLIO GRID */}
      <section className="py-16 md:py-24 border-b border-white/5 bg-black">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto space-y-12">
            
            {/* Header info */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-8">
              <div className="space-y-3 flex flex-col items-center md:items-start text-center md:text-left w-full md:w-auto">
                <span className="text-[10px] font-mono tracking-[0.3em] text-purple-400 uppercase block">WEBSITES</span>
                <h2 className="text-3xl font-medium tracking-tight text-white uppercase">Websites we've built</h2>
                <p className="text-xs text-zinc-500 max-w-md font-light mx-auto md:mx-0">Content platforms, admin systems and data-driven products built for brands, creators and organisations. Open any project to see what sits behind it.</p>
              </div>

              {/* Filtering tabs */}
              <div className="flex flex-wrap justify-center md:justify-start gap-x-6 gap-y-2 text-[10px] font-mono uppercase tracking-widest text-zinc-500 w-full md:w-auto">
                {categories.map((cat) => {
                  const isActive = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`pb-1 transition-all hover:text-white cursor-pointer ${
                        isActive 
                          ? "text-purple-400 border-b border-purple-500" 
                          : "border-b border-transparent"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Asymmetric 12-column grid layout */}
            {isLoading ? (
              <div className="border border-white/10 bg-black/30 p-12 text-center text-zinc-400 font-mono text-xs">Loading web projects...</div>
            ) : filteredWebsites.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                {filteredWebsites.map((project, idx) => (
                  <div
                    key={project.id}
                    className={`${getGridSpanClass(idx)} flex flex-col justify-between`}
                  >
                    <article
                      onClick={() => setSelectedProject(project)}
                      className="group border border-white/5 bg-zinc-950/40 hover:border-white/20 transition-all duration-300 flex flex-col flex-1 justify-between overflow-hidden cursor-pointer w-full max-w-full mx-auto"
                    >
                      <div>
                        {/* Aspect Image Container */}
                        <div className="w-full h-auto overflow-hidden relative border-b border-white/5 bg-transparent">
                          <img 
                            src={project.thumbnail_url || "/images/webdev/editorial%20image%20placement.png"} 
                            alt={project.title} 
                            className="w-full h-auto group-hover:scale-102 transition-all duration-700 block"
                            referrerPolicy="no-referrer"
                          />
                        </div>

                        {/* Card metadata */}
                        <div className="p-6 space-y-3 text-center md:text-left">
                          <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block">
                            {getProjectTag(project).toUpperCase()}
                          </span>
                          <h4 className="text-xl font-semibold text-white tracking-tight leading-tight uppercase group-hover:text-purple-300 transition-colors">
                            {project.title}
                          </h4>
                          <p className="text-xs text-zinc-400 font-light leading-relaxed">{project.description}</p>
                        </div>
                      </div>

                      <div className="p-6 pt-2 flex justify-center md:justify-start">
                        <span className="text-[10px] font-mono tracking-widest text-purple-400 uppercase font-bold flex items-center gap-1 group-hover:text-white transition-colors">
                          VIEW PROJECT <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 border border-dashed border-white/10 bg-black/50">
                <Globe className="h-8 w-8 text-zinc-600 mb-4" />
                <p className="text-zinc-500 font-medium font-mono text-xs uppercase">Web Showcase Coming Soon</p>
                <p className="text-zinc-600 text-[11px] mt-2 font-light">We are currently curating links to our latest web projects under this filter.</p>
              </div>
            )}

          </div>
        </div>
      </section>

      {/* 11 — DYNAMIC FULL-SCREEN/CINEMATIC DESIGN CASE STUDY OVERLAY */}
      {selectedProject && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-stretch justify-center bg-black/95 transition-opacity duration-300 overflow-hidden">
          {/* Backdrop closer click target */}
          <div className="absolute inset-0 cursor-pointer" onClick={() => setSelectedProject(null)}></div>
          
          {/* Close Button */}
          <button 
            onClick={() => setSelectedProject(null)} 
            className="fixed top-6 right-12 text-zinc-500 hover:text-white p-3 transition-colors cursor-pointer z-50 bg-black/80 rounded-full border border-white/5 shadow-lg animate-fade-in"
          >
            <X className="w-6 h-6" />
          </button>
          
          {/* Modal Container: Viewport-constrained, overflow-hidden */}
          <div className="relative bg-zinc-950 w-full h-full flex flex-col md:flex-row z-10 shadow-2xl overflow-y-auto md:overflow-hidden max-h-screen">
            
            {/* Left Side: Browser Mockup Preview */}
            <div className="w-full md:w-[60%] lg:w-[65%] h-auto md:h-full flex flex-col justify-center p-4 sm:p-8 md:p-16 lg:p-20 bg-zinc-950 border-b md:border-b-0 md:border-r border-white/5 shrink-0">
              <div className="w-full flex-1 flex flex-col justify-center max-h-full overflow-hidden">
                <div className="bg-zinc-900 border border-white/10 rounded-xl overflow-hidden shadow-2xl flex flex-col max-h-full">
                  {/* Browser Header Bar */}
                  <div className="bg-zinc-950 px-4 py-3 flex items-center border-b border-white/5 gap-2 select-none shrink-0">
                    <div className="flex gap-1.5 shrink-0">
                      <span className="w-3 h-3 rounded-full bg-red-500/80"></span>
                      <span className="w-3 h-3 rounded-full bg-yellow-500/80"></span>
                      <span className="w-3 h-3 rounded-full bg-green-500/80"></span>
                    </div>
                    <div className="bg-zinc-900/60 text-zinc-500 text-[10px] font-mono py-1 px-4 rounded-md mx-auto max-w-md w-full truncate text-center flex items-center justify-center gap-1.5 border border-white/5">
                      <Globe className="w-3 h-3 text-purple-500/70" />
                      <span>{selectedProject.external_url || "https://www.quantum-climb.com"}</span>
                    </div>
                    {/* Placeholder space on right to balance dots */}
                    <div className="w-[38px] shrink-0" />
                  </div>
                  
                  {/* Browser Screen: Contains the image */}
                  <div className="bg-transparent relative aspect-video md:flex-1 overflow-hidden">
                    <img 
                      src={selectedProject.thumbnail_url || "/images/webdev/editorial%20image%20placement.png"} 
                      alt={selectedProject.title} 
                      className="w-full h-full object-contain object-top block"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side: Details panel */}
            <div className="w-full md:w-[40%] lg:w-[35%] h-auto md:h-full flex flex-col bg-zinc-950 md:overflow-hidden relative">
              {/* Scrollable Content wrapper */}
              <div className="flex-1 overflow-visible md:overflow-y-auto p-6 sm:p-10 space-y-8">
                {/* Title info */}
                <div className="space-y-2 pt-4">
                  <span className="text-[10px] font-mono text-purple-400 uppercase tracking-[0.3em] font-bold">
                    {getProjectTag(selectedProject).toUpperCase()}
                  </span>
                  <h3 className="text-3xl md:text-4xl font-semibold text-white tracking-tight uppercase leading-none">
                    {selectedProject.title}
                  </h3>
                </div>

                {/* Metadata fields (only what has been entered) */}
                {getClientName(selectedProject) || getYear(selectedProject) ? (
                  <div className="grid grid-cols-2 gap-6 border-t border-b border-white/5 py-6 text-xs font-mono">
                    {getClientName(selectedProject) ? (
                      <div>
                        <span className="text-zinc-500 block mb-0.5 uppercase text-[9px]">CLIENT / ORG</span>
                        <span className="text-white font-medium">{getClientName(selectedProject)}</span>
                      </div>
                    ) : null}
                    {getYear(selectedProject) ? (
                      <div>
                        <span className="text-zinc-500 block mb-0.5 uppercase text-[9px]">YEAR</span>
                        <span className="text-white font-medium">{getYear(selectedProject)}</span>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {/* Case Study / Description */}
                {getCaseStudy(selectedProject) ? (
                <div className="space-y-3">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block font-semibold">CASE STUDY</span>
                  <p className="text-zinc-300 text-sm leading-relaxed font-light whitespace-pre-wrap">
                    {getCaseStudy(selectedProject)}
                  </p>
                </div>
                ) : null}

                {/* Key Features list */}
                {getFeatures(selectedProject).length > 0 && (
                <div className="space-y-3">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block">KEY FEATURES</span>
                  <ul className="space-y-2 text-xs font-light text-zinc-400">
                    {getFeatures(selectedProject).map((feature, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                )}

                {/* Technology tokens */}
                {getTechnology(selectedProject).length > 0 && (
                <div className="space-y-3 pb-6">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block">TECHNOLOGY</span>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {getTechnology(selectedProject).map((tech) => (
                      <span 
                        key={tech} 
                        className="px-2.5 py-1 bg-white/5 border border-white/10 text-white font-mono text-[10px] tracking-wider uppercase font-semibold"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
                )}
              </div>

              {/* View live site action (sticky at bottom of sidebar) */}
              <div className="p-6 sm:p-10 pt-4 border-t border-white/5 bg-zinc-900/50 backdrop-blur-md shrink-0 space-y-3">
                {(() => {
                  const study = findCaseStudyForUrl(selectedProject.external_url, caseStudies);
                  return study && onOpenCaseStudy ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProject(null);
                        onOpenCaseStudy(study.slug);
                      }}
                      className="w-full py-5 bg-purple-600 text-white font-semibold text-xs tracking-widest uppercase hover:bg-purple-500 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      READ THE CASE STUDY →
                    </button>
                  ) : null;
                })()}
                <a
                  href={selectedProject.external_url || "https://www.quantum-climb.com"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-5 bg-white text-black font-semibold text-xs tracking-widest uppercase hover:bg-purple-600 hover:text-white transition-all duration-300 flex items-center justify-center gap-2 border border-white cursor-pointer"
                >
                  VIEW LIVE PROJECT <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

          </div>
        </div>,
        document.body
      )}

    </>
  );
}
