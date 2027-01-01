import { useState } from "react";
import { MediaHero, heroTitleClass } from "./MediaHero";
import { IntroVideo } from "./IntroVideo";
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

  const media = id ? (
    <IntroVideo videoId={id} title="Introduction video" playing={playingId === id} onPlay={() => setPlayingId(id)} />
  ) : (
    <img src={picture} alt="" className="w-full h-full object-cover" />
  );

  return (
    <MediaHero media={media}>
      <h1 className={heroTitleClass}>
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
    </MediaHero>
  );
}
