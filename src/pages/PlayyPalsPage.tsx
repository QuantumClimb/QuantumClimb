import { useState } from "react";
import { ArrowLeft, Play } from "lucide-react";
import { MediaHero, heroTitleClass } from "../components/MediaHero";
import { PLAYYPALS, PLAYYPALS_SHORTS, shortThumbnail } from "../lib/playyPals";

type PlayyPalsPageProps = Readonly<{
  onOpenContactModal: () => void;
  onBackToAIVideo: () => void;
}>;

export function PlayyPalsPage({ onOpenContactModal, onBackToAIVideo }: PlayyPalsPageProps) {
  // Only one player is loaded at a time, so starting a short stops the previous one.
  const [playing, setPlaying] = useState<string | null>(null);

  return (
    <div className="relative overflow-x-hidden bg-[var(--bg-primary)] text-zinc-300">
      <MediaHero>
        <button
          onClick={onBackToAIVideo}
          className="inline-flex items-center gap-2 text-[10px] font-mono tracking-[0.25em] text-zinc-400 hover:text-white uppercase transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> AI VIDEO
        </button>
        <h1 className={heroTitleClass}>{PLAYYPALS.title}</h1>
        <p className="max-w-xl text-base text-zinc-400 leading-relaxed font-light">{PLAYYPALS.description}</p>
        <div className="flex flex-wrap items-center gap-5">
          <button
            onClick={onOpenContactModal}
            className="px-8 py-4 bg-white text-black font-semibold text-xs uppercase tracking-wider hover:bg-purple-600 hover:text-white transition-colors cursor-pointer"
          >
            Start a Project
          </button>
          <a
            href={PLAYYPALS.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] font-mono tracking-widest text-zinc-400 hover:text-white uppercase transition-colors"
          >
            YOUTUBE CHANNEL ↗
          </a>
        </div>
      </MediaHero>

      <section className="py-8 md:py-12 bg-black" aria-label="PlayyPals shorts">
        <ul className="container mx-auto px-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {PLAYYPALS_SHORTS.map((short) => (
            <li key={short.id} className="space-y-2">
              <div data-theme="dark" className="aspect-[9/16] w-full border border-white/10 bg-zinc-950 overflow-hidden">
                {playing === short.id ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${short.id}?autoplay=1&rel=0&playsinline=1`}
                    title={short.title}
                    className="w-full h-full border-none"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                ) : (
                  <button
                    onClick={() => setPlaying(short.id)}
                    className="group relative w-full h-full cursor-pointer"
                    aria-label={`Play: ${short.title}`}
                  >
                    <img src={shortThumbnail(short.id)} alt="" loading="lazy" className="w-full h-full object-cover" />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-colors">
                      <span className="w-12 h-12 rounded-full border border-white/30 bg-black/60 flex items-center justify-center text-white group-hover:bg-purple-600 group-hover:border-purple-600 transition-colors">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </span>
                  </button>
                )}
              </div>
              <h2 className="text-sm font-medium text-white leading-snug">{short.title}</h2>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
