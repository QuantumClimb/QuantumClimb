import { useEffect, useRef, useState } from "react";
import type { SiteVideo } from "./supabase";
import { readQueryParam } from "./featured";

/**
 * Tracks the video shown in a page's top player. A `?video=<id>` deep link (from the
 * home page featured carousel) selects that video, scrolls to the player and plays it.
 * Picking a video from the list afterwards also plays it.
 */
export function useSelectedVideo(videos: SiteVideo[], playerSectionId: string) {
  const [initialId] = useState(() => readQueryParam("video"));
  const [selectedId, setSelectedId] = useState<string | null>(initialId);
  const [wantsAutoplay, setWantsAutoplay] = useState(Boolean(initialId));
  const scrollPending = useRef(Boolean(initialId));

  const found = videos.find((video) => video.id === selectedId);
  const active = found ?? videos[0];

  // Videos can load after the page mounts, so wait until the deep-linked one exists.
  useEffect(() => {
    if (!scrollPending.current || !found) {
      return;
    }
    const timer = globalThis.setTimeout(() => {
      scrollPending.current = false;
      globalThis.document.getElementById(playerSectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 400);
    return () => globalThis.clearTimeout(timer);
  }, [found, playerSectionId]);

  const select = (video: SiteVideo) => {
    setSelectedId(video.id);
    setWantsAutoplay(true);
  };

  return { active, autoplay: wantsAutoplay && Boolean(found), select };
}
