import { useState } from "react";
import { Play } from "lucide-react";
import type { ProjectVideo } from "../lib/aiProjects";
import { extractYouTubeVideoId } from "../lib/supabase";

const isShort = (url: string) => url.includes("/shorts/");

/** A project's videos: shorts in an upright grid, everything else wide. */
export function ProjectVideos({ videos }: Readonly<{ videos: ProjectVideo[] }>) {
  // Only one player is loaded at a time, so starting a video stops the previous one.
  const [playing, setPlaying] = useState<string | null>(null);
  const playable = videos.flatMap((video) => {
    const id = extractYouTubeVideoId(video.url);
    return id ? [{ id, title: video.title || "Video", short: isShort(video.url) }] : [];
  });

  return (
    <div className="space-y-8">
      {[false, true].map((short) => {
        const group = playable.filter((video) => video.short === short);
        if (group.length === 0) return null;
        return (
          <ul key={String(short)} className={`grid gap-4 md:gap-6 ${short ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"}`}>
            {group.map((video) => (
              <li key={video.id} className="space-y-2">
                <div data-theme="dark" className={`${short ? "aspect-[9/16]" : "aspect-video"} w-full border border-white/10 bg-zinc-950 overflow-hidden`}>
                  {playing === video.id ? (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&playsinline=1`}
                      title={video.title}
                      className="w-full h-full border-none"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  ) : (
                    <button onClick={() => setPlaying(video.id)} className="group relative w-full h-full cursor-pointer" aria-label={`Play: ${video.title}`}>
                      <img src={`https://i.ytimg.com/vi/${video.id}/${short ? "oar2" : "hqdefault"}.jpg`} alt="" loading="lazy" className="w-full h-full object-cover" />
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
            ))}
          </ul>
        );
      })}
    </div>
  );
}
