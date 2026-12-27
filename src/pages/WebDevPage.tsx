import { useMemo } from "react";
import { TechCanvas } from "../components/TechCanvas";
import { Reveal } from "../components/Reveal";
import type { CaseStudy } from "../lib/caseStudies";
import { useVisibility } from "../lib/visibility";
import { useSiteContent } from "../lib/siteContent";
import { IntroVideo } from "../components/IntroVideo";

type WebDevPageProps = Readonly<{
  onOpenContactModal: () => void;
  onNavigateWork?: () => void;
  caseStudies?: CaseStudy[];
  onOpenCaseStudy?: (slug: string) => void;
}>;

export function WebDevPage({ onOpenContactModal, onNavigateWork, caseStudies = [], onOpenCaseStudy }: WebDevPageProps) {
  const images = useSiteContent().content["page.images"];
  const { visibility } = useVisibility();
  const liveStudies = useMemo(() => caseStudies.filter((study) => study.enabled), [caseStudies]);

  return (
    <div className="relative overflow-x-hidden bg-[var(--bg-primary)] text-zinc-300">
      
      {/* 01 — HERO */}
      <section data-theme="dark" className="relative min-h-[85vh] flex items-center justify-center overflow-hidden border-b border-white/5 bg-black pt-28 md:pt-0">
        {/* Full-width Background Image */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/35 to-black z-10"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-black z-10"></div>
          <img 
            src={images["web-dev.hero"]} 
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
                SECURITY / CMS / APP DEVELOPMENT
              </span>
            </Reveal>

            <Reveal type="mask">
              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[110px] font-medium tracking-tighter text-white leading-[0.85] uppercase">
                YOU BUILT YOUR SITE. <br />
                <span className="text-zinc-500 italic font-serif">BUT IS IT SAFE?</span>
              </h1>
            </Reveal>

            <Reveal type="fade-up" delay={0.2}>
              <p className="text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed font-light">
                Building a website is the easy part now. Is it compliant? Are your visitors' details protected? We check it, fix it, add the database and sign-in providers, give you a CMS to run it and develop the app to go with it.
              </p>
            </Reveal>
            
            <Reveal type="fade-up" delay={0.3} className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={onOpenContactModal}
                className="w-full sm:w-auto px-10 py-5 bg-white text-black font-semibold tracking-tight hover:bg-purple-600 hover:text-white transition-all duration-300 uppercase text-xs flex items-center justify-center gap-2 border border-white cursor-pointer"
              >
                TALK TO US →
              </button>
              
              {visibility.work ? (
                <button
                  onClick={onNavigateWork}
                  className="w-full sm:w-auto px-10 py-5 bg-transparent border border-white/20 text-white font-semibold tracking-tight hover:border-white transition-all duration-300 uppercase text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  SEE OUR WORK →
                </button>
              ) : null}
            </Reveal>
          </div>
        </div>
      </section>

      <IntroVideo service="web-dev" />

      {/* 07 — WHAT WE BUILD */}
      <section className="py-16 md:py-24 border-b border-white/5 bg-zinc-950/20">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.2fr] gap-16 items-center">
            
            {/* Visual Panel */}
            <div className="border border-white/10 bg-zinc-950 overflow-hidden relative aspect-[4/3] w-full">
              <img 
                src={images["web-dev.capabilities"]} 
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
                  { title: "SECURITY REVIEW", desc: "We check your site for exposed keys, open data, weak access rules and unprotected forms, then fix them." },
                  { title: "COMPLIANCE READINESS", desc: "Privacy policy, cookie consent and data handling reviewed against the rules that apply to you." },
                  { title: "SIGN-IN PROVIDERS", desc: "Email, Google and other logins set up properly, with roles so people only see what they should." },
                  { title: "DATABASE SETUP", desc: "A structured, backed-up database connected to your site, protected by row-level security." },
                  { title: "CONTENT MANAGEMENT", desc: "An admin panel so you can edit pages, products and media without touching code." },
                  { title: "APP DEVELOPMENT", desc: "Web and mobile apps built on the same secure database, sign-in and admin foundations." },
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
                <h2 className="text-4xl font-medium tracking-tight text-white uppercase">THE PART YOU CAN'T SEE.</h2>
                <p className="text-xs text-zinc-500 leading-relaxed font-light pt-2">
                  Your site can look finished and still be wide open. We focus on what sits behind it: who can edit, where the data lives and how it is protected.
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
                src={images["web-dev.philosophy"]} 
                alt="Designed engineered evolving physical system" 
                className="w-full h-full object-cover" 
                referrerPolicy="no-referrer"
              />
            </div>

          </div>
        </div>
      </section>

      {/* 12 — LET'S BUILD IT (CTA) */}
      <section className="py-16 md:py-32 bg-black relative overflow-hidden border-t border-white/5">
        {/* Full-bleed background */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/45 to-black z-10"></div>
          <img 
            src={images["web-dev.cta"]} 
            alt="Generative modular construction CTA backdrop" 
            className="w-full h-full object-cover opacity-35 brightness-125 animate-ken-burns"
            referrerPolicy="no-referrer"
          />
          <TechCanvas />
        </div>

        <div className="container mx-auto px-6 relative z-20 text-center">
          <div className="max-w-3xl mx-auto space-y-10">
            <div className="space-y-4">
              <span className="text-[10px] font-mono tracking-[0.35em] text-purple-400 uppercase block">ALREADY BUILT YOUR SITE?</span>
              <h2 className="text-3xl sm:text-4xl md:text-6xl font-medium tracking-tighter text-white uppercase leading-[0.9]">
                LET'S <br />
                <span className="text-zinc-500 italic font-serif">SECURE IT.</span>
              </h2>
              <p className="text-sm text-zinc-500 max-w-md mx-auto leading-relaxed pt-2 font-light">
                Send us your site. We'll tell you what is exposed, what is missing and how to fix it.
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
                REQUEST A SECURITY REVIEW →
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
