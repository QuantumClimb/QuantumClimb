import { useState } from "react";

/** Tries each candidate image in turn (e.g. maxres thumbnail, then hq) until one loads. */
export function FallbackImage({ sources, alt, className }: Readonly<{ sources: string[]; alt: string; className?: string }>) {
  const [index, setIndex] = useState(0);
  if (index >= sources.length) return null;
  return <img src={sources[index]} alt={alt} loading="lazy" className={className} onError={() => setIndex(index + 1)} referrerPolicy="no-referrer" />;
}
