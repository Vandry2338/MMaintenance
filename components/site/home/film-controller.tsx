"use client";

import { useEffect, useRef } from "react";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Drives the home page scroll film the way the SiteScape CinematicHero does: the section is a
 * tall track, the stage is `position: sticky`, and scroll position alone decides which scene
 * shows. No pinning library, no timers, so it cannot drift out of step with the scrollbar.
 *
 * Without JavaScript or with reduced motion this never runs and the film stays a plain column
 * of full-screen scenes (see .film-scene in globals.css).
 */
export function FilmController() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = ref.current?.closest<HTMLElement>("[data-film]");
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const scenes = Array.from(section.querySelectorAll<HTMLElement>("[data-film-scene]"));
    const n = scenes.length;
    if (n < 2) return;
    const parts = scenes.map((scene) => ({
      scene,
      media: scene.querySelector<HTMLElement>("[data-film-media]"),
      word: scene.querySelector<HTMLElement>("[data-film-word]"),
      card: scene.querySelector<HTMLElement>("[data-film-card]"),
      copy: scene.querySelector<HTMLElement>("[data-film-copy]"),
    }));
    const rail = section.querySelector<HTMLElement>("[data-film-rail]");
    const counter = section.querySelector<HTMLElement>("[data-film-count]");

    section.style.setProperty("--film-n", String(n));
    section.classList.add("film--cinematic");

    let frame = 0;
    let last = -1;

    const render = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const progress = travel > 0 ? clamp01(-rect.top / travel) : 0;
      if (Math.abs(progress - last) < 0.0005) return;
      last = progress;
      const pos = progress * (n - 1);

      parts.forEach((p, i) => {
        const offset = pos - i; // negative: still to come; positive: already passed
        const d = Math.abs(offset);
        // Hold each scene, then cut fast: fully on within 0.38 of its slot, gone by 0.62.
        const o = clamp01((0.62 - d) / 0.24);
        p.scene.style.opacity = String(o);
        p.scene.style.visibility = o === 0 ? "hidden" : "visible";
        p.scene.style.zIndex = String(o > 0.5 ? 2 : 1);
        if (p.media) p.media.style.transform = `scale(${1.1 - 0.1 * clamp01(1 - d)})`;
        if (p.word) {
          p.word.style.transform = `translate3d(0, ${(-offset * 48).toFixed(1)}px, 0)`;
          p.word.style.opacity = String(clamp01(1 - d * 2.2));
        }
        if (p.card) p.card.style.transform = `translate3d(0, ${(-offset * 90).toFixed(1)}px, 0)`;
        if (p.copy) {
          p.copy.style.opacity = String(clamp01(1 - pos / 0.42));
          p.copy.style.transform = `translate3d(0, ${(-pos * 60).toFixed(1)}px, 0)`;
        }
      });
      if (rail) rail.style.transform = `scaleY(${progress.toFixed(4)})`;
      if (counter)
        counter.textContent = `${String(Math.min(n, Math.round(pos) + 1)).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
    };

    const request = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    render();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      section.classList.remove("film--cinematic");
      parts.forEach((p) => {
        p.scene.removeAttribute("style");
        p.media?.removeAttribute("style");
        p.word?.removeAttribute("style");
        p.card?.removeAttribute("style");
        p.copy?.removeAttribute("style");
      });
    };
  }, []);

  return <span ref={ref} hidden />;
}
