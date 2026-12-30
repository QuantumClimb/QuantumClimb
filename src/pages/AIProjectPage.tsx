import { ArrowLeft, ArrowRight } from "lucide-react";
import { FallbackImage } from "../components/FallbackImage";
import { ProjectVideos } from "../components/ProjectVideos";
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

export function AIProjectPage({ project, onOpenContactModal, onBackToAIVideo }: AIProjectPageProps) {
  const videoId = extractYouTubeVideoId(project.videoUrl);
  const heroImages = aiProjectHeroImages(project);
  // The main video is already in the header.
  const moreVideos = project.videos.filter((video) => extractYouTubeVideoId(video.url) !== videoId);

  return (
    <div className="relative overflow-x-hidden bg-[var(--bg-primary)] text-zinc-300">
      {/* 01 — THE FILM: player on the left, title on the right (stacked on mobile) */}
      <section id="film" className="border-b border-white/5 bg-black pt-[84px] sm:pt-[96px]">
        <div className="container mx-auto px-6 py-8 md:py-12 grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-12 items-center">
          <div className="aspect-video w-full border border-white/10 bg-zinc-950 overflow-hidden">
            {videoId ? (
              <iframe
                src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`}
                title={project.title}
                className="w-full h-full border-none"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            ) : (
              <FallbackImage sources={heroImages} alt="" className="w-full h-full object-cover" />
            )}
          </div>

          <div className="space-y-4">
            <button
              onClick={onBackToAIVideo}
              className="inline-flex items-center gap-2 text-[10px] font-mono tracking-[0.25em] text-zinc-400 hover:text-white uppercase transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> AI VIDEO
            </button>
            <span className="block text-purple-400 text-[10px] font-mono uppercase tracking-[0.25em] font-bold">
              {[...(project.status === "ongoing" ? ["ONGOING"] : []), ...project.meta].join("  /  ")}
            </span>
            <h1 className="text-4xl sm:text-5xl font-medium tracking-tighter text-white leading-[0.95] uppercase">
              {project.title}
            </h1>
            <p className="text-lg text-zinc-400 leading-relaxed font-light italic font-serif">{project.tagline}</p>
            {videoId ? (
              <a
                href={`https://www.youtube.com/watch?v=${videoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-[10px] font-mono tracking-widest text-zinc-400 hover:text-white uppercase transition-colors"
              >
                WATCH ON YOUTUBE ↗
              </a>
            ) : null}
          </div>
        </div>
      </section>

      {/* 03 — SYNOPSIS */}
      {project.synopsis.length > 0 ? (
      <section className="py-10 md:py-14 border-b border-white/5 bg-black">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.4fr] gap-12 lg:gap-20">
            <div className="space-y-3">
              <Eyebrow>THE PROJECT</Eyebrow>
              <h2 className="text-3xl font-medium tracking-tight text-white uppercase">ABOUT THE PROJECT.</h2>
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
      ) : null}

      {moreVideos.length > 0 ? (
        <section className="py-10 md:py-14 border-b border-white/5 bg-black">
          <div className="container mx-auto px-6">
            <div className="max-w-6xl mx-auto space-y-8">
              <Eyebrow>{videoId ? "MORE VIDEOS" : "VIDEOS"}</Eyebrow>
              <ProjectVideos videos={moreVideos} />
            </div>
          </div>
        </section>
      ) : null}

      {project.apps.map((app) => (
        <section key={app.name} className="py-10 md:py-14 border-b border-white/5 bg-zinc-950/20">
          <div className="container mx-auto px-6">
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="max-w-2xl space-y-3">
                <Eyebrow>WE ALSO BUILT</Eyebrow>
                <h2 className="text-3xl font-medium tracking-tight text-white uppercase">{app.name}</h2>
                <p className="text-sm text-zinc-400 leading-relaxed font-light">{app.text}</p>
                {/^https:\/\//i.test(app.url) ? (
                  <a href={app.url} target="_blank" rel="noopener noreferrer" className="inline-block text-[10px] font-mono tracking-widest text-purple-400 hover:text-white uppercase">
                    OPEN ↗
                  </a>
                ) : null}
              </div>
              {app.images.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-3">
                  {app.images.map((src, i) => (
                    <a key={src} href={src} target="_blank" rel="noopener noreferrer">
                      <img src={src} alt={`${app.name} screen ${i + 1}`} loading="lazy" className="w-full aspect-[16/9] object-cover object-top border border-white/10" />
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ))}

      {/* 04 — HOW WE MADE IT */}
      {project.process.length > 0 ? (
        <section className="py-10 md:py-14 border-b border-white/5 bg-zinc-950/20">
          <div className="container mx-auto px-6">
            <div className="max-w-6xl mx-auto space-y-12">
              <div className="space-y-3">
                <Eyebrow>BEHIND THE FILM</Eyebrow>
                <h2 className="text-3xl font-medium tracking-tight text-white uppercase">HOW WE MADE IT.</h2>
              </div>

              <ol className="space-y-px bg-white/5 border border-white/10">
                {project.process.map((step, i) => (
                  <li key={i} className="bg-black grid md:grid-cols-[80px_1fr_1fr] gap-6 p-6 md:p-8 items-start">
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
        <section className="py-10 md:py-14 border-b border-white/5 bg-black">
          <div className="container mx-auto px-6">
            <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-20">
              {project.tools.length > 0 ? (
                <div className="space-y-6">
                  <Eyebrow>TOOLS & CRAFT</Eyebrow>
                  <div className="flex flex-wrap gap-3">
                    {project.tools.map((tool, i) => (
                      <span key={i} className="border border-white/10 bg-zinc-950/40 px-3 py-2 text-[10px] font-mono tracking-wider text-zinc-300 uppercase">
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
                    {project.facts.map((fact, i) => (
                      <div key={i} className="border-t border-white/10 pt-3">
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
        <section className="py-10 md:py-14 border-b border-white/5 bg-zinc-950/20">
          <div className="container mx-auto px-6">
            <div className="max-w-6xl mx-auto space-y-10">
              <div className="space-y-3">
                <Eyebrow>FRAMES</Eyebrow>
                <h2 className="text-3xl font-medium tracking-tight text-white uppercase">GALLERY.</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {project.gallery.map((src, i) => (
                  <img key={i} src={src} alt={`${project.title} still`} loading="lazy" className="w-full aspect-[16/9] object-cover border border-white/10" />
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* 07 — CREDITS */}
      {project.credits.length > 0 ? (
        <section className="py-10 md:py-14 border-b border-white/5 bg-black">
          <div className="container mx-auto px-6">
            <div className="max-w-6xl mx-auto space-y-8">
              <Eyebrow>CREDITS</Eyebrow>
              <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-5">
                {project.credits.map((credit, i) => (
                  <div key={i}>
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
      <section className="py-12 md:py-16 bg-black relative overflow-hidden">
        <div className="container mx-auto px-6 relative z-20 text-center">
          <div className="max-w-3xl mx-auto space-y-8">
            <Eyebrow>YOUR TURN</Eyebrow>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-tighter text-white uppercase leading-[0.95]">
              WANT SOMETHING LIKE THIS? <br />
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
