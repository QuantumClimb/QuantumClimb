import { useState } from "react";
import { Play } from "lucide-react";
import { youTubeThumbnails } from "../lib/featured";

type IntroVideoProps = Readonly<{
  videoId: string;
  title: string;
  playing: boolean;
  onPlay: () => void;
  /** Own pictures to show first, before YouTube's. */
  posters?: string[];
}>;

/** A YouTube video that shows its poster until pressed. Fills its parent. */
export function IntroVideo({ videoId, title, playing, onPlay, posters = [] }: IntroVideoProps) {
  const candidates = [...new Set([...posters, ...youTubeThumbnails(`https://youtu.be/${videoId}`)])];
  // maxresdefault does not exist for every video, so move on to the next picture.
  const [failed, setFailed] = useState<string[]>([]);
  const poster = candidates.find((src) => !failed.includes(src)) ?? candidates[candidates.length - 1];
  const skip = () => setFailed((current) => [...current, poster]);

  if (playing) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="w-full h-full border-none"
      />
    );
  }

  return (
    <button type="button" onClick={onPlay} aria-label={`Play: ${title}`} className="group relative block w-full h-full cursor-pointer">
      <img
        src={poster}
        onError={skip}
        // YouTube answers a missing size with a tiny grey picture rather than an error.
        onLoad={(event) => {
          if (event.currentTarget.naturalWidth <= 120) skip();
        }}
        referrerPolicy="no-referrer"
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
