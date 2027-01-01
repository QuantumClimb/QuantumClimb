import type { ReactNode } from "react";

export const heroGridClass = "container mx-auto px-6 py-8 md:py-12 grid gap-8 items-center";
export const heroColumnsClass = "lg:grid-cols-[1.35fr_1fr] lg:gap-12";
export const heroSectionClass = "relative z-10 border-b border-white/5 bg-black pt-[84px] sm:pt-[96px]";
export const heroMediaClass = "aspect-video w-full border border-white/10 bg-zinc-950 overflow-hidden";

/**
 * Compact page header (the home page carousel shares its layout): picture or video on the left,
 * title and text on the right (stacked on mobile). Without media the text takes the full width.
 */
export function MediaHero({ media, children }: Readonly<{ media?: ReactNode; children: ReactNode }>) {
  return (
    <section className={heroSectionClass}>
      <div className={`${heroGridClass} ${media ? heroColumnsClass : ""}`}>
        {media ? <div className={heroMediaClass}>{media}</div> : null}
        <div className="qc-text-box min-w-0 space-y-5">{children}</div>
      </div>
    </section>
  );
}

export const heroTitleClass = "text-4xl sm:text-5xl xl:text-6xl font-medium tracking-tighter text-white leading-[0.95] uppercase break-words";
