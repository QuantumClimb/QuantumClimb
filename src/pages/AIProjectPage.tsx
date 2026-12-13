import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Reveal } from "../components/Reveal";
import { TechCanvas } from "../components/TechCanvas";
import { extractYouTubeVideoId } from "../lib/supabase";
import { aiProjectHeroImages, type AIProject } from "../lib/aiProjects";

type AIProjectPageProps = Readonly<{
  project: AIProject;
  onOpenContactModal: () => void;
  onBackToAIVideo: () => void;
}>;

function Eyebrow({ children }: Readonly<{ children: string }>) {
  return <span className="text-[10px] font-mono tracking-[0.3em] text-purple-400 uppercase block">{children}</span>;
}

/** Tries each candidate image in turn (e.g. maxres thumbnail, then hq) until one loads. */
function FallbackImage({ sources, alt, className }: Readonly<{ sources: string[]; alt: string; className?: string }>) {
  const [index, setIndex] = useState(0);
  if (index >= sources.length) return null;
  return <img src={sources[index]} alt={alt} className={className} onError={() => setIndex(index + 1)} referrerPolicy="no-referrer" />;
}

export function AIProjectPage({ project, onOpenContactModal, onBackToAIVideo }: AIProjectPageProps) {
  const videoId = extractYouTubeVideoId(project.videoUrl);
  const heroImages = aiProjectHeroImages(project);

  return (
    <div className="relative overflow-x-hidden bg-[var(--bg-primary)] text-zinc-300">
      {/* 01 — HERO */}
      <section data-theme="dark" className="relative min-h-[70vh] flex items-end overflow-hidden border-b border-white/5 bg-black pt-28 pb-14">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-black z-10"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-black/60 z-10"></div>
          <FallbackImage sources={heroImages} alt="" className="w-full h-full object-cover opacity-40 animate-ken-burns" />
          <TechCanvas />
        </div>

        <div className="container mx-auto px-6 relative z-20">
          <div className="max-w-5xl space-y-6">
            <button
              onClick={onBackToAIVideo}
              className="inline-flex items-center gap-2 text-[10px] font-mono tracking-[0.25em] text-zinc-400 hover:text-white uppercase transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> AI VIDEO
            </button>

            <Reveal type="mask">
              <span className="inline-block px-3 py-1 bg-purple-600/10 border border-purple-600/20 text-purple-400 text-[10px] font-mono uppercase tracking-[0.3em] font-bold">
                {project.meta.join("  /  ")}
              </span>
            </Reveal>

            <Reveal type="mask">
              <h1 className="text-5xl sm:text-7xl lg:text-[110px] font-medium tracking-tighter text-white leading-[0.88] uppercase">
                {project.title}
              </h1>
            </Reveal>

            <Reveal type="fade-up" delay={0.2}>
              <p className="text-lg md:text-xl text-zinc-400 max-w-3xl leading-relaxed font-light italic font-serif">{project.tagline}</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 02 — THE FILM */}
      {videoId ? (
        <section id="film" className="py-16 md:py-24 border-b border-white/5 bg-zinc-950/20">
          <div className="container mx-auto px-6">
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="relative border border-white/10 bg-black aspect-[16/9] overflow-hidden w-full">
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`}
                  title={project.title}
                  className="w-full h-full border-none"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
              <a
                href={`https://www.youtube.com/watch?v=${videoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-[10px] font-mono tracking-widest text-zinc-400 hover:text-white uppercase transition-colors"
              >
                WATCH ON YOUTUBE ↗
              </a>
            </div>
          </div>
        </section>
      ) : null}

      {/* 03 — SYNOPSIS */}
      <section className="py-16 md:py-24 border-b border-white/5 bg-black">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.4fr] gap-12 lg:gap-20">
            <div className="space-y-3">
              <Eyebrow>THE PROJECT</Eyebrow>
              <h2 className="text-3xl font-medium tracking-tight text-white uppercase">ABOUT THE FILM.</h2>
              <p className="text-lg text-purple-300 font-light italic font-serif leading-snug pt-2">{project.logline}</p>
            </div>
            <div className="space-y-5">
              {project.synopsis.map((paragraph, i) => (
                <p key={i} className="text-sm text-zinc-400 leading-relaxed font-light">{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 04 — HOW WE MADE IT */}
      {project.process.length > 0 ? (
        <section className="py-16 md:py-24 border-b border-white/5 bg-zinc-950/20">
          <div className="container mx-auto px-6">
            <div className="max-w-6xl mx-auto space-y-12">
              <div className="space-y-3">
                <Eyebrow>BEHIND THE FILM</Eyebrow>
                <h2 className="text-3xl font-medium tracking-tight text-white uppercase">HOW WE MADE IT.</h2>
              </div>

              <ol className="space-y-px bg-white/5 border border-white/10">
                {project.process.map((step, i) => (
                  <li key={step.title} className="bg-black grid md:grid-cols-[80px_1fr_1fr] gap-6 p-6 md:p-8 items-start">
                    <span className="text-3xl font-mono text-purple-500/80">{String(i + 1).padStart(2, "0")}</span>
                    <div className="space-y-2">
                      <h3 className="text-sm font-semibold text-white uppercase tracking-wider">{step.title}</h3>
                      <p className="text-xs text-zinc-500 leading-relaxed font-light">{step.text}</p>
                    </div>
                    {step.image ? (
                      <img src={step.image} alt={step.title} className="w-full aspect-[16/9] object-cover border border-white/10" />
                    ) : null}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      ) : null}

      {/* 05 — TOOLS & FACTS */}
      {project.tools.length > 0 || project.facts.length > 0 ? (
        <section className="py-16 md:py-24 border-b border-white/5 bg-black">
          <div className="container mx-auto px-6">
            <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-20">
              {project.tools.length > 0 ? (
                <div className="space-y-6">
                  <Eyebrow>TOOLS & CRAFT</Eyebrow>
                  <div className="flex flex-wrap gap-3">
                    {project.tools.map((tool) => (
                      <span key={tool} className="border border-white/10 bg-zinc-950/40 px-3 py-2 text-[10px] font-mono tracking-wider text-zinc-300 uppercase">
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
              {project.facts.length > 0 ? (
                <div className="space-y-6">
                  <Eyebrow>BY THE NUMBERS</Eyebrow>
                  <dl className="grid grid-cols-2 gap-6">
                    {project.facts.map((fact) => (
                      <div key={fact.label} className="border-t border-white/10 pt-3">
                        <dt className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">{fact.label}</dt>
                        <dd className="text-xl text-white font-medium mt-1">{fact.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* 06 — GALLERY */}
      {project.gallery.length > 0 ? (
        <section className="py-16 md:py-24 border-b border-white/5 bg-zinc-950/20">
          <div className="container mx-auto px-6">
            <div className="max-w-6xl mx-auto space-y-10">
              <div className="space-y-3">
                <Eyebrow>FRAMES</Eyebrow>
                <h2 className="text-3xl font-medium tracking-tight text-white uppercase">GALLERY.</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {project.gallery.map((src) => (
                  <img key={src} src={src} alt={`${project.title} still`} loading="lazy" className="w-full aspect-[16/9] object-cover border border-white/10" />
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* 07 — CREDITS */}
      {project.credits.length > 0 ? (
        <section className="py-16 md:py-24 border-b border-white/5 bg-black">
          <div className="container mx-auto px-6">
            <div className="max-w-6xl mx-auto space-y-8">
              <Eyebrow>CREDITS</Eyebrow>
              <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-5">
                {project.credits.map((credit) => (
                  <div key={credit.role + credit.name}>
                    <dt className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">{credit.role}</dt>
                    <dd className="text-sm text-white mt-1">{credit.name}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      ) : null}

      {/* 08 — CTA */}
      <section className="py-16 md:py-28 bg-black relative overflow-hidden">
        <div className="container mx-auto px-6 relative z-20 text-center">
          <div className="max-w-3xl mx-auto space-y-8">
            <Eyebrow>YOUR TURN</Eyebrow>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-tighter text-white uppercase leading-[0.95]">
              WANT A FILM LIKE THIS? <br />
              <span className="text-zinc-500 italic font-serif">Bring us the idea.</span>
            </h2>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-2">
              <button
                onClick={onOpenContactModal}
                className="w-full sm:w-auto px-10 py-5 bg-white text-black font-semibold text-xs uppercase tracking-wider hover:bg-purple-600 hover:text-white transition-colors cursor-pointer border border-white"
              >
                START A PROJECT →
              </button>
              <button
                onClick={onBackToAIVideo}
                className="w-full sm:w-auto px-10 py-5 bg-transparent border border-white/20 text-white font-semibold text-xs uppercase tracking-wider hover:border-white transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                MORE AI VIDEO WORK <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
