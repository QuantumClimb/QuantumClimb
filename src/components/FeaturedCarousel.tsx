import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { extractYouTubeVideoId } from "../lib/supabase";
import type { FeaturedSlide } from "../lib/featured";
import { IntroVideo } from "./IntroVideo";
import { heroColumnsClass, heroGridClass, heroMediaClass, heroSectionClass } from "./MediaHero";

const ROTATE_MS = 7000;

type FeaturedCarouselProps = Readonly<{
  items: FeaturedSlide[];
  onSelect: (item: FeaturedSlide) => void;
  /** Key of the video playing on the page, so only one plays at a time. */
  playing: string | null;
  onPlay: (key: string | null) => void;
}>;

function prefersReducedMotion() {
  return globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

/** Home page banner: the same header layout as the other pages (video left, details right), one slide per featured item. */
export function FeaturedCarousel({ items, onSelect, playing, onPlay }: FeaturedCarouselProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = items.length;
  const current = Math.min(index, Math.max(count - 1, 0));
  const isPlaying = items.some((item) => item.key === playing);

  const go = useCallback(
    (next: number) => {
      setIndex((((next % count) + count) % count));
      onPlay(null);
    },
    [count, onPlay],
  );

  // No rotation while someone is watching or reading, here or further down the page.
  useEffect(() => {
    if (count < 2 || paused || playing !== null || prefersReducedMotion()) {
      return;
    }
    const timer = globalThis.setTimeout(() => go(current + 1), ROTATE_MS);
    return () => globalThis.clearTimeout(timer);
  }, [count, paused, playing, current, go]);

  if (count === 0) {
    return null;
  }

  const arrowClass = "flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border border-white/20 text-white transition-colors hover:border-white";

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      className={heroSectionClass}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* Slides share one grid cell, so the banner keeps the height of the tallest. */}
      <div className="grid">
        {items.map((item, i) => {
          const videoId = item.videoUrl ? extractYouTubeVideoId(item.videoUrl) : null;
          const Title = i === 0 ? "h1" : "h2";
          return (
            <div
              key={item.key}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              className={`col-start-1 row-start-1 min-w-0 transition-[opacity,visibility] duration-700 ${i === current ? "visible opacity-100" : "invisible opacity-0"}`}
            >
              <div className={`${heroGridClass} ${heroColumnsClass}`}>
                <div data-theme="dark" className={heroMediaClass}>
                  {videoId ? (
                    <IntroVideo
                      videoId={videoId}
                      title={item.title}
                      posters={item.images}
                      playing={isPlaying && playing === item.key && i === current}
                      onPlay={() => onPlay(item.key)}
                    />
                  ) : (
                    <img src={item.images[0]} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="qc-text-box min-w-0 space-y-5">
                  {item.badge ? (
                    <span className="inline-block border border-purple-600/30 bg-purple-600/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-purple-400">
                      {item.badge}
                    </span>
                  ) : null}
                  <Title className="text-3xl sm:text-4xl xl:text-5xl font-medium tracking-tighter text-white leading-none uppercase break-words">
                    {item.title}
                  </Title>
                  {item.blurb ? <p className="line-clamp-4 text-base font-light leading-relaxed text-zinc-400">{item.blurb}</p> : null}
                  <button
                    type="button"
                    onClick={() => onSelect(item)}
                    className="inline-flex w-full sm:w-auto cursor-pointer items-center justify-center gap-2 border border-white bg-white px-8 py-4 text-xs font-semibold uppercase tracking-tight text-black transition-all duration-300 hover:bg-purple-600 hover:text-white"
                  >
                    {item.ctaLabel || "VIEW NOW"} <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {count > 1 ? (
        <div className="container mx-auto flex items-center justify-between gap-4 px-6 pb-6">
          <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2" role="tablist" aria-label="Choose featured slide">
            {items.map((item, i) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={i === current}
                aria-label={`Show ${item.title}`}
                onClick={() => go(i)}
                className="group flex h-11 min-w-0 max-w-12 flex-1 cursor-pointer items-center"
              >
                <span className={`block h-[3px] w-full transition-colors ${i === current ? "bg-purple-500" : "bg-white/30 group-hover:bg-white/60"}`} />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Previous slide" onClick={() => go(current - 1)} className={arrowClass}>
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" aria-label="Next slide" onClick={() => go(current + 1)} className={arrowClass}>
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
