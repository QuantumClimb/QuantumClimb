import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { FeaturedSlide } from "../lib/featured";

const ROTATE_MS = 7000;

type FeaturedCarouselProps = Readonly<{
  items: FeaturedSlide[];
  onSelect: (item: FeaturedSlide) => void;
}>;

// Tries each candidate in order (YouTube max-res can 404 for some videos).
function SlideImage({ item, eager }: Readonly<{ item: FeaturedSlide; eager: boolean }>) {
  const candidates = item.images;
  const [attempt, setAttempt] = useState(0);
  const src = candidates[attempt] ?? item.mobileImage;

  if (!src) {
    return null;
  }

  return (
    <picture>
      {item.mobileImage ? <source media="(max-width: 767px)" srcSet={item.mobileImage} /> : null}
      <img
        src={src}
        alt=""
        className="h-full w-full object-cover brightness-110"
        referrerPolicy="no-referrer"
        loading={eager ? "eager" : "lazy"}
        onError={() => setAttempt((value) => value + 1)}
      />
    </picture>
  );
}

function prefersReducedMotion() {
  return globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

export function FeaturedCarousel({ items, onSelect }: FeaturedCarouselProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = items.length;
  const current = Math.min(index, Math.max(count - 1, 0));

  const go = useCallback(
    (next: number) => setIndex((((next % count) + count) % count)),
    [count],
  );

  useEffect(() => {
    if (count < 2 || paused || prefersReducedMotion()) {
      return;
    }
    const timer = globalThis.setTimeout(() => go(current + 1), ROTATE_MS);
    return () => globalThis.clearTimeout(timer);
  }, [count, paused, current, go]);

  if (count === 0) {
    return null;
  }

  return (
    <section
      data-theme="dark"
      aria-roledescription="carousel"
      aria-label="Featured"
      className="relative min-h-[85vh] overflow-hidden border-b border-white/5 bg-black"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* Slide backgrounds (cross-fade) */}
      {items.map((item, i) => (
        <div
          key={item.key}
          aria-hidden={i !== current}
          className={`absolute inset-0 transition-opacity duration-1000 ${i === current ? "opacity-100" : "opacity-0"}`}
        >
          <SlideImage item={item} eager={i === 0} />
        </div>
      ))}

      {/* Legibility gradients */}
      {/* A banner made for phones only needs the bottom shade behind the text there. */}
      <div className={`absolute inset-0 bg-gradient-to-r from-black via-black/60 to-black/10 ${items[current]?.mobileImage ? "hidden md:block" : ""}`} />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/50" />

      {/* Slide copy */}
      <div className="relative z-10 mx-auto grid min-h-[85vh] max-w-7xl items-end px-6 pb-28 pt-40 md:items-center md:pb-24">
        {items.map((item, i) => (
          <div
            key={item.key}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            aria-hidden={i !== current}
            className={`col-start-1 row-start-1 max-w-2xl transition-all duration-700 ${
              i === current ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
            }`}
          >
            {item.badge ? (
              <span className="mb-5 inline-block border border-purple-600/30 bg-purple-600/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-purple-400">
                {item.badge}
              </span>
            ) : null}
            <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight text-white md:text-6xl">
              {item.title}
            </h1>
            {item.blurb ? (
              <p className="mt-5 max-w-xl text-base font-light leading-relaxed text-zinc-300 md:text-lg">
                {item.blurb}
              </p>
            ) : null}
            <button
              type="button"
              tabIndex={i === current ? 0 : -1}
              onClick={() => onSelect(item)}
              className="mt-8 inline-flex cursor-pointer items-center gap-2 border border-white bg-white px-10 py-4 text-xs font-semibold uppercase tracking-tight text-black transition-all duration-300 hover:bg-purple-600 hover:text-white"
            >
              {item.ctaLabel || "VIEW NOW"} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Controls */}
      {count > 1 ? (
        <div className="absolute bottom-8 left-0 right-0 z-20">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6">
            <div className="flex items-center gap-2" role="tablist" aria-label="Choose featured slide">
              {items.map((item, i) => (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={i === current}
                  aria-label={`Show ${item.title}`}
                  onClick={() => go(i)}
                  className="group flex h-11 w-12 cursor-pointer items-center"
                >
                  <span
                    className={`block h-[3px] w-full transition-colors ${
                      i === current ? "bg-purple-500" : "bg-white/30 group-hover:bg-white/60"
                    }`}
                  />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => go(current - 1)}
                className="flex h-11 w-11 cursor-pointer items-center justify-center border border-white/20 text-white transition-colors hover:border-white"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => go(current + 1)}
                className="flex h-11 w-11 cursor-pointer items-center justify-center border border-white/20 text-white transition-colors hover:border-white"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
