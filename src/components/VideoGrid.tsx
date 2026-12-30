import { useEffect, useState } from "react";
import { Play } from "lucide-react";
import { extractYouTubeVideoId } from "../lib/supabase";
import { readQueryParam } from "../lib/featured";

export type GridVideo = { url: string; title: string; id?: string; thumbnail?: string | null };

const isShort = (url: string) => url.includes("/shorts/");

/**
 * Videos that play where they are: shorts in an upright grid, everything else wide.
 * A `?video=<id>` link (from the home page) starts that video and scrolls to it.
 */
export function VideoGrid({ videos }: Readonly<{ videos: GridVideo[] }>) {
  // Only one player is loaded at a time, so starting a video stops the previous one.
  const [linkedId] = useState(() => readQueryParam("video"));
  const [playing, setPlaying] = useState<string | null>(linkedId);
  const linkedIsLoaded = videos.some((video) => video.id === linkedId);

  // Videos can load after the page mounts, so wait until the linked one exists.
  useEffect(() => {
    if (!linkedId || !linkedIsLoaded) return;
    const timer = globalThis.setTimeout(() => globalThis.document.getElementById(`video-${linkedId}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 400);
    return () => globalThis.clearTimeout(timer);
  }, [linkedId, linkedIsLoaded]);

  return (
    <div className="space-y-8">
      {[false, true].map((short) => {
        const group = videos.filter((video) => isShort(video.url) === short);
        if (group.length === 0) return null;
        return (
          <ul key={String(short)} className={`grid gap-4 md:gap-6 ${short ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"}`}>
            {group.map((video) => {
              const youTubeId = extractYouTubeVideoId(video.url);
              const key = video.id ?? youTubeId ?? video.url;
              const thumbnail = video.thumbnail || (youTubeId ? `https://i.ytimg.com/vi/${youTubeId}/${short ? "oar2" : "hqdefault"}.jpg` : "");
              let player = null;
              if (playing === key) {
                player = youTubeId ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${youTubeId}?autoplay=1&rel=0&playsinline=1`}
                    title={video.title}
                    className="w-full h-full border-none"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                ) : (
                  <video src={video.url} controls autoPlay playsInline className="w-full h-full" />
                );
              }
              return (
                <li key={key} id={`video-${key}`} className="space-y-2">
                  <div data-theme="dark" className={`${short ? "aspect-[9/16]" : "aspect-video"} w-full border border-white/10 bg-zinc-950 overflow-hidden`}>
                    {player ?? (
                      <button type="button" onClick={() => setPlaying(key)} className="group relative w-full h-full cursor-pointer" aria-label={`Play: ${video.title}`}>
                        {thumbnail ? <img src={thumbnail} alt="" loading="lazy" className="w-full h-full object-cover" /> : null}
                        <span className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-colors">
                          <span className="w-12 h-12 rounded-full border border-white/30 bg-black/60 flex items-center justify-center text-white group-hover:bg-purple-600 group-hover:border-purple-600 transition-colors">
                            <Play className="w-5 h-5 fill-current ml-0.5" />
                          </span>
                        </span>
                      </button>
                    )}
                  </div>
                  <h3 className="text-sm font-medium text-white leading-snug">{video.title}</h3>
                </li>
              );
            })}
          </ul>
        );
      })}
    </div>
  );
}
