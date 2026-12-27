import { useState } from "react";
import { Play } from "lucide-react";
import { useSiteContent } from "../lib/siteContent";
import type { ServiceId } from "../lib/services";
import { extractYouTubeVideoId } from "../lib/supabase";

/** A service page's intro video. Nothing is shown until a YouTube link is saved in admin. */
export function IntroVideo({ service }: Readonly<{ service: ServiceId }>) {
  const url = useSiteContent().content["page.videos"][service];
  const id = url ? extractYouTubeVideoId(url) : null;
  const [playingId, setPlayingId] = useState<string | null>(null);
  // maxresdefault does not exist for every video.
  const [posterFailed, setPosterFailed] = useState(false);
  if (!id) return null;

  return (
    <section aria-label="Introduction video" className="py-12 md:py-20 border-b border-white/5 bg-black">
      <div className="container mx-auto px-6">
        <div className="max-w-5xl mx-auto aspect-video border border-white/10 bg-zinc-950 overflow-hidden">
          {playingId === id ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
              title="Introduction video"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="w-full h-full"
            />
          ) : (
            <button type="button" onClick={() => setPlayingId(id)} aria-label="Play introduction video" className="group relative block w-full h-full cursor-pointer">
              <img
                src={`https://img.youtube.com/vi/${id}/${posterFailed ? "hqdefault" : "maxresdefault"}.jpg`}
                onError={() => setPosterFailed(true)}
                alt=""
                loading="lazy"
                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
              />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="w-20 h-20 rounded-full bg-purple-600 text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Play className="w-8 h-8 translate-x-0.5" fill="currentColor" />
                </span>
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
