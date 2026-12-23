import { useMemo, useState, useEffect, useRef } from "react";
import { readQueryParam } from "../lib/featured";
import { TechCanvas } from "../components/TechCanvas";
import { ArrowRight, ArrowDown, Check, Globe, X, ExternalLink } from "lucide-react";
import { Reveal } from "../components/Reveal";
import type { PortfolioItem } from "../lib/supabase";
import { findCaseStudyForUrl, type CaseStudy } from "../lib/caseStudies";
import { createPortal } from "react-dom";

type WebDevPageProps = Readonly<{
  onOpenContactModal: () => void;
  items?: PortfolioItem[];
  isLoading?: boolean;
  caseStudies?: CaseStudy[];
  onOpenCaseStudy?: (slug: string) => void;
}>;

export function WebDevPage({ onOpenContactModal, items = [], isLoading = false, caseStudies = [], onOpenCaseStudy }: WebDevPageProps) {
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

  const liveStudies = useMemo(() => caseStudies.filter((study) => study.enabled), [caseStudies]);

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

  const scrollToSection = (id: string) => {
    const el = globalThis.document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="relative overflow-x-hidden bg-[var(--bg-primary)] text-zinc-300">
      
      {/* 01 — HERO */}
      <section data-theme="dark" className="relative min-h-[85vh] flex items-center justify-center overflow-hidden border-b border-white/5 bg-black pt-28 md:pt-0">
        {/* Full-width Background Image */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/35 to-black z-10"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-black z-10"></div>
          <img 
            src="/images/Build%20a%20Website%20CTA..png" 
            alt="Web development hero background" 
            className="w-full h-full object-cover opacity-35 brightness-125 animate-ken-burns"
            referrerPolicy="no-referrer"
          />
          {/* Grid overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:40px_40px] z-10 opacity-30"></div>
          <TechCanvas />
        </div>

        <div className="container mx-auto px-6 relative z-20 text-center">
          <div className="max-w-4xl mx-auto space-y-8">
            <Reveal type="mask" className="flex justify-center">
              <span className="inline-block px-3 py-1 bg-purple-600/10 border border-purple-600/20 text-purple-400 text-[10px] font-mono uppercase tracking-[0.3em] font-bold">
                CMS / DATABASE / SECURITY
              </span>
            </Reveal>

            <Reveal type="mask">
              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[110px] font-medium tracking-tighter text-white leading-[0.85] uppercase">
                YOUR CONTENT. <br />
                <span className="text-zinc-500 italic font-serif">YOUR DATA. SECURED.</span>
              </h1>
            </Reveal>

            <Reveal type="fade-up" delay={0.2}>
              <p className="text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed font-light">
                We design and build content management systems, databases and secure admin platforms, so your team controls what is published, your data stays protected and nothing waits on a developer.
              </p>
            </Reveal>
            
            <Reveal type="fade-up" delay={0.3} className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={onOpenContactModal}
                className="w-full sm:w-auto px-10 py-5 bg-white text-black font-semibold tracking-tight hover:bg-purple-600 hover:text-white transition-all duration-300 uppercase text-xs flex items-center justify-center gap-2 border border-white cursor-pointer"
              >
                TALK TO US →
              </button>
              
              <button
                onClick={() => scrollToSection("featured-project")}
                className="w-full sm:w-auto px-10 py-5 bg-transparent border border-white/20 text-white font-semibold tracking-tight hover:border-white transition-all duration-300 uppercase text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                PLATFORMS WE'VE DELIVERED ↓
              </button>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 02 — FEATURED PROJECT */}
      <section id="featured-project" className="py-16 md:py-24 border-b border-white/5 bg-zinc-950/20 relative">

        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-6xl mx-auto">
            
            {/* Header */}
            <div className="mb-10 space-y-2">
              <span className="text-[10px] font-mono tracking-[0.3em] text-purple-400 uppercase">SELECTED WORK</span>
              <h2 className="text-3xl font-medium tracking-tight text-white uppercase">FEATURED</h2>
            </div>

            {/* Layout: Large horizontal project */}
            {displayWebsites.slice(0, 1).map(project => (
              <div key={project.id} className="grid lg:grid-cols-[1.5fr_1fr] gap-12 items-start">
                {/* Left image area */}
                <div 
                  onClick={() => setSelectedProject(project)}
                  className="relative border border-white/10 bg-transparent overflow-hidden group cursor-pointer w-full h-auto"
                >
                  <img 
                    src={project.thumbnail_url || "/images/webdev/editorial%20image%20placement.png"} 
                    alt={project.title} 
                    className="w-full h-auto group-hover:scale-102 transition-all duration-700 block"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Right project info */}
                <div className="border border-white/10 bg-zinc-950/60 p-8 space-y-8 flex flex-col justify-between h-full min-h-[300px]">
                  <div className="space-y-6">
                    <div>
                      <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block mb-1">PROJECT NAME</span>
                      <h3 className="text-3xl font-semibold text-white uppercase tracking-tight leading-none">{project.title}</h3>
                    </div>

                    <div className="border-t border-b border-white/5 py-4">
                      <span className="text-zinc-600 block mb-0.5 uppercase text-[9px] font-mono">CATEGORY</span>
                      <span className="text-purple-300 font-mono text-xs font-medium">{getProjectTag(project)}</span>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block">ONE-SENTENCE DESCRIPTION</span>
                      <p className="text-xs text-zinc-400 leading-relaxed font-light">{project.description}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedProject(project)}
                    className="w-full py-4 border border-white/25 text-white font-semibold text-xs tracking-wider uppercase hover:border-white transition-all cursor-pointer text-center bg-transparent mt-4"
                  >
                    VIEW PROJECT →
                  </button>
                </div>
              </div>
            ))}

          </div>
        </div>
      </section>

      {/* 03 & 04 & 05 & 06 — PROJECT PORTFOLIO GRID */}
      <section className="py-16 md:py-24 border-b border-white/5 bg-black">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto space-y-12">
            
            {/* Header info */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-8">
              <div className="space-y-3 flex flex-col items-center md:items-start text-center md:text-left w-full md:w-auto">
                <span className="text-[10px] font-mono tracking-[0.3em] text-purple-400 uppercase block">THE WORK</span>
                <h2 className="text-3xl font-medium tracking-tight text-white uppercase">Platforms we've delivered</h2>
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

      {/* 07 — WHAT WE BUILD */}
      <section className="py-16 md:py-24 border-b border-white/5 bg-zinc-950/20">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.2fr] gap-16 items-center">
            
            {/* Visual Panel */}
            <div className="border border-white/10 bg-zinc-950 overflow-hidden relative aspect-[4/3] w-full">
              <img 
                src="/images/webdev/what%20we%20build.png" 
                alt="Capabilities visual artwork" 
                className="w-full h-full object-cover" 
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Details details */}
            <div className="space-y-8">
              <div className="space-y-2">
                <span className="text-[10px] font-mono tracking-[0.3em] text-purple-400 uppercase">CAPABILITIES</span>
                <h2 className="text-3xl font-medium tracking-tight text-white uppercase">WHAT WE DO</h2>
              </div>

              <div className="grid sm:grid-cols-2 gap-6 pt-4 border-t border-white/5">
                {[
                  { title: "CONTENT MANAGEMENT", desc: "Admin dashboards that let your team edit pages, products and media without touching code." },
                  { title: "DATABASES & APIs", desc: "Structured, backed-up data models with clean APIs for your site, apps and tools." },
                  { title: "SECURITY & ACCESS CONTROL", desc: "Authentication, roles and row-level security so people only see and change what they should." },
                  { title: "ADMIN & WORKFLOW PLATFORMS", desc: "Internal systems built around how your business actually runs." },
                  { title: "MIGRATION & INTEGRATION", desc: "Move off fragile setups and connect payments, email, CRMs and other systems safely." },
                  { title: "MANAGED & MONITORED", desc: "Ongoing updates, backups and reviews so the platform stays fast and secure after launch." }
                ].map((spec, i) => (
                  <div key={i} className="space-y-1">
                    <h4 className="text-xs font-semibold text-white uppercase tracking-wider">{spec.title}</h4>
                    <p className="text-xs text-zinc-500 leading-relaxed font-light">{spec.desc}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 08 — ADD A STRONG VISUAL PROJECT MOMENT */}
      {displayWebsites.length > 1 && (
        <section className="py-16 md:py-24 border-b border-white/5 bg-black">
          <div className="container mx-auto px-6">
            <div className="max-w-6xl mx-auto space-y-8 flex flex-col items-center md:items-start text-center md:text-left">
              <span className="text-[10px] font-mono tracking-[0.3em] text-purple-400 uppercase block">PROJECT / DIGITAL EXPERIENCE</span>
              
              {/* Large project image box */}
              <div 
                onClick={() => setSelectedProject(displayWebsites[1])}
                className="border border-white/10 bg-transparent overflow-hidden relative w-full h-auto group cursor-pointer"
              >
                <img 
                  src={displayWebsites[1].thumbnail_url || "/images/webdev/portfolio%20empty_transition%20image.png"} 
                  alt={displayWebsites[1].title} 
                  className="w-full h-auto group-hover:scale-101 transition-all duration-700 block"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pt-4 w-full">
                <div className="space-y-2 flex flex-col items-center md:items-start text-center md:text-left w-full md:w-auto">
                  <h3 className="text-2xl font-semibold text-white uppercase tracking-tight">{displayWebsites[1].title}</h3>
                  <p className="text-xs text-zinc-500 max-w-xl font-light mx-auto md:mx-0">{getCaseStudy(displayWebsites[1])}</p>
                </div>
                <button
                  onClick={() => setSelectedProject(displayWebsites[1])}
                  className="px-8 py-4 border border-white/25 text-white font-semibold text-xs tracking-wider uppercase hover:border-white transition-all cursor-pointer text-center bg-transparent shrink-0 mx-auto md:mx-0"
                >
                  VIEW PROJECT →
                </button>
              </div>

            </div>
          </div>
        </section>
      )}

      {/* CASE STUDIES + CLIENT QUOTES: only appear once real, enabled case studies exist */}
      {liveStudies.length > 0 && (
        <section className="py-16 md:py-24 border-b border-white/5 bg-zinc-950/20">
          <div className="container mx-auto px-6">
            <div className="max-w-6xl mx-auto space-y-10">
              <div className="space-y-2">
                <span className="text-[10px] font-mono tracking-[0.3em] text-purple-400 uppercase block">CASE STUDIES</span>
                <h2 className="text-3xl font-medium tracking-tight text-white uppercase">How we solved it</h2>
              </div>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {liveStudies.map((study) => (
                  <button
                    key={study.slug}
                    type="button"
                    onClick={() => onOpenCaseStudy?.(study.slug)}
                    className="group text-left border border-white/10 bg-zinc-950/60 hover:border-purple-500/40 transition-colors cursor-pointer overflow-hidden"
                  >
                    {study.heroImage ? <img src={study.heroImage} alt="" loading="lazy" className="aspect-video w-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" /> : null}
                    <div className="p-5 space-y-2">
                      <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">{[study.client, study.sector].filter(Boolean).join(" / ")}</div>
                      <h3 className="text-xl font-medium uppercase tracking-tight text-white">{study.title}</h3>
                      {study.tagline ? <p className="text-xs font-light leading-relaxed text-zinc-400 line-clamp-3">{study.tagline}</p> : null}
                      <span className="inline-block pt-2 text-xs font-mono uppercase tracking-wider text-purple-400">Read case study →</span>
                    </div>
                  </button>
                ))}
              </div>
              {liveStudies.some((study) => study.quote) ? (
                <div className="grid gap-6 md:grid-cols-2 pt-6">
                  {liveStudies
                    .filter((study) => study.quote)
                    .map((study) => (
                      <figure key={study.slug} className="border-l-2 border-purple-500 pl-5">
                        <blockquote className="text-lg font-light leading-relaxed text-white">“{study.quote}”</blockquote>
                        <figcaption className="mt-3 text-xs text-zinc-400">
                          {[study.quoteAuthor, study.quoteRole].filter(Boolean).join(", ") || study.client}
                        </figcaption>
                      </figure>
                    ))}
                </div>
              ) : null}
            </div>
          </div>
        </section>
      )}

      {/* 10 — NOT JUST A WEBSITE */}
      <section className="py-16 md:py-24 border-b border-white/5 bg-zinc-950/20">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.2fr_1fr] gap-16 items-center">
            
            {/* Details details */}
            <div className="space-y-8">
              <div className="space-y-3">
                <span className="text-[10px] font-mono tracking-[0.3em] text-purple-400 uppercase block font-bold">PHILOSOPHY</span>
                <h2 className="text-4xl font-medium tracking-tight text-white uppercase">BUILT BEHIND THE SCREEN.</h2>
                <p className="text-xs text-zinc-500 leading-relaxed font-light pt-2">
                  The page visitors see is the smallest part. We focus on the systems behind it: who can edit, where the data lives and how it is protected.
                </p>
              </div>

              {/* Three compact principles */}
              <div className="grid sm:grid-cols-3 gap-6 border-t border-white/5 pt-6">
                {[
                  { title: "CONTROLLABLE", desc: "Your team manages content and data through a simple admin, with no developer needed for everyday changes." },
                  { title: "SECURE", desc: "Access is role-based, data is protected at the database level and every change is deliberate." },
                  { title: "MAINTAINED", desc: "We keep building, backing up, monitoring and improving the platform after launch." }
                ].map((spec, i) => (
                  <div key={i} className="space-y-2 border-l border-white/10 pl-4">
                    <h4 className="text-xs font-semibold text-white uppercase tracking-wider">{spec.title}</h4>
                    <p className="text-[11px] text-zinc-500 leading-relaxed font-light">{spec.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Visual Panel */}
            <div className="border border-white/10 bg-zinc-950 overflow-hidden relative aspect-[4/3] w-full">
              <img 
                src="/images/webdev/not%20just%20a%20website.png" 
                alt="Designed engineered evolving physical system" 
                className="w-full h-full object-cover" 
                referrerPolicy="no-referrer"
              />
            </div>

          </div>
        </div>
      </section>

      {/* MORE WORK SHOWCASE ROW */}
      {displayWebsites.length > 2 && (
        <section className="py-16 md:py-24 border-b border-white/5 bg-black">
          <div className="container mx-auto px-6">
            <div className="max-w-6xl mx-auto space-y-12">
              <div className="space-y-2 flex flex-col items-center md:items-start text-center md:text-left">
                <span className="text-[10px] font-mono tracking-[0.3em] text-purple-400 uppercase block">ADDITIONAL PRODUCTIONS</span>
                <h2 className="text-3xl font-medium tracking-tight text-white uppercase">MORE WORK</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayWebsites.slice(2).map((project) => (
                  <button
                    key={project.id}
                    onClick={() => setSelectedProject(project)}
                    className="text-center md:text-left border border-white/5 bg-zinc-950/40 hover:border-white/20 transition-all duration-300 group cursor-pointer flex flex-col justify-between w-full max-w-full mx-auto"
                  >
                    <div>
                      <div className="w-full h-auto overflow-hidden relative border-b border-white/5 bg-transparent">
                        <img 
                          src={project.thumbnail_url || "/images/webdev/editorial%20image%20placement.png"} 
                          alt={project.title} 
                          className="w-full h-auto group-hover:scale-102 transition-transform duration-700 block"
                        />
                      </div>
                      <div className="p-6 space-y-2">
                        <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block">{getProjectTag(project).toUpperCase()}</span>
                        <h4 className="text-lg font-semibold text-white tracking-tight uppercase leading-tight">{project.title}</h4>
                        <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">{project.description}</p>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-2 flex justify-center md:justify-start">
                      <span className="text-[10px] font-mono tracking-widest text-purple-400 uppercase font-bold flex items-center gap-1 group-hover:text-white transition-colors">
                        VIEW PROJECT <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 12 — LET'S BUILD IT (CTA) */}
      <section className="py-16 md:py-32 bg-black relative overflow-hidden border-t border-white/5">
        {/* Full-bleed background */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/45 to-black z-10"></div>
          <img 
            src="/images/webdev/lets%20build%20it.png" 
            alt="Generative modular construction CTA backdrop" 
            className="w-full h-full object-cover opacity-35 brightness-125 animate-ken-burns"
            referrerPolicy="no-referrer"
          />
          <TechCanvas />
        </div>

        <div className="container mx-auto px-6 relative z-20 text-center">
          <div className="max-w-3xl mx-auto space-y-10">
            <div className="space-y-4">
              <span className="text-[10px] font-mono tracking-[0.35em] text-purple-400 uppercase block">NEED CONTROL OF YOUR CONTENT AND DATA?</span>
              <h2 className="text-3xl sm:text-4xl md:text-6xl font-medium tracking-tighter text-white uppercase leading-[0.9]">
                LET'S <br />
                <span className="text-zinc-500 italic font-serif">BUILD IT.</span>
              </h2>
              <p className="text-sm text-zinc-500 max-w-md mx-auto leading-relaxed pt-2 font-light">
                Tell us how your content and data are managed today. We'll show you a safer, simpler way to run it.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center max-w-md mx-auto pt-4">
              <button
                onClick={onOpenContactModal}
                className="w-full px-8 py-5 bg-white text-black font-semibold text-xs uppercase tracking-wider hover:bg-purple-600 hover:text-white transition-colors cursor-pointer border border-white"
              >
                TALK TO US →
              </button>
              <button
                onClick={onOpenContactModal}
                className="w-full px-8 py-5 bg-transparent border border-white/20 text-white font-semibold text-xs uppercase tracking-wider hover:border-white transition-colors cursor-pointer"
              >
                REQUEST A PLATFORM REVIEW →
              </button>
            </div>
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

    </div>
  );
}
