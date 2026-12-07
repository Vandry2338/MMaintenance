"use client";

import { useEffect, useState } from "react";

type NetworkInformation = { saveData?: boolean; effectiveType?: string };

/**
 * Silent hero loop over the poster photograph. Not loaded on phones on a slow connection,
 * with data saving on, or with reduced motion (DESIGN.md sections 5 and 6).
 */
export function HeroVideo({ mp4, webm }: { mp4: string | null; webm: string | null }) {
  const [play, setPlay] = useState(false);
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: NetworkInformation }).connection;
    const slow = conn?.saveData === true || /(^|-)2g$/.test(conn?.effectiveType ?? "");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPlay(!slow && !reduced && (mp4 !== null || webm !== null));
  }, [mp4, webm]);
  if (!play) return null;
  return (
    <video
      className="absolute inset-0 h-full w-full object-cover"
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden
      tabIndex={-1}
    >
      {webm ? <source src={`/media/${webm}`} type="video/webm" /> : null}
      {mp4 ? <source src={`/media/${mp4}`} type="video/mp4" /> : null}
    </video>
  );
}
