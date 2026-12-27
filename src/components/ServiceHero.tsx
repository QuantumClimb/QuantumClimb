import { useState } from "react";
import { Play } from "lucide-react";
import { useSiteContent } from "../lib/siteContent";
import type { ServiceId } from "../lib/services";
import { extractYouTubeVideoId } from "../lib/supabase";

/**
 * Compact header for a service page: intro video on the left, title and text on the right (stacked on mobile).
 * Until a YouTube link is saved in admin, the page's hero picture takes the video's place.
 */
export function ServiceHero({ service, onStart }: Readonly<{ service: ServiceId; onStart: () => void }>) {
  const { content } = useSiteContent();
  const { title, accent, text } = content["page.heroes"][service];
  const url = content["page.videos"][service];
  const picture = content["page.images"][`${service}.hero`];
  const id = url ? extractYouTubeVideoId(url) : null;
  const [playingId, setPlayingId] = useState<string | null>(null);
  // maxresdefault does not exist for every video.
  const [failedPosterId, setFailedPosterId] = useState<string | null>(null);

  let media = <img src={picture} alt="" className="w-full h-full object-cover" />;
  if (id && playingId === id) {
    media = (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
        title="Introduction video"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="w-full h-full"
      />
    );
  } else if (id) {
    media = (
      <button type="button" onClick={() => setPlayingId(id)} aria-label="Play introduction video" className="group relative block w-full h-full cursor-pointer">
        <img
          src={`https://img.youtube.com/vi/${id}/${failedPosterId === id ? "hqdefault" : "maxresdefault"}.jpg`}
          onError={() => setFailedPosterId(id)}
          alt=""
          className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity"
        />
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="w-16 h-16 rounded-full bg-purple-600 text-white flex items-center justify-center group-hover:scale-110 transition-transform">
            <Play className="w-7 h-7 translate-x-0.5" fill="currentColor" />
          </span>
        </span>
      </button>
    );
  }

  return (
    <section data-theme="dark" className="border-b border-white/5 bg-black pt-[84px] sm:pt-[96px]">
      <div className="container mx-auto px-6 py-8 md:py-12 grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12 items-center">
        <div className="aspect-video w-full border border-white/10 bg-zinc-950 overflow-hidden">{media}</div>
        <div className="space-y-5">
          <h1 className="text-4xl sm:text-5xl xl:text-6xl font-medium tracking-tighter text-white leading-[0.95] uppercase">
            {title} {accent ? <span className="text-zinc-500 italic font-serif">{accent}</span> : null}
          </h1>
          <p className="text-base text-zinc-400 leading-relaxed font-light">{text}</p>
          <button
            type="button"
            onClick={onStart}
            className="w-full sm:w-auto px-8 py-4 bg-white text-black font-semibold tracking-tight hover:bg-purple-600 hover:text-white transition-all duration-300 uppercase text-xs border border-white cursor-pointer"
          >
            START A PROJECT →
          </button>
        </div>
      </div>
    </section>
  );
}
