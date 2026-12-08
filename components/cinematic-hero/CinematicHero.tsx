"use client";

import { ArrowRight, Check, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef } from "react";
import { mountScrollHero, type HeroMedia } from "./hero-scroll";
import "./hero-scroll.css";

/**
 * Cinematic Scroll kit hero (owner-supplied, 9 Dec 2026): a tall section with a sticky stage,
 * a canvas that scrubs an image sequence with the scroll, and headline beats in step with the
 * frame actually shown. The h1, summary, transcript and calls to action are real HTML; the
 * runtime only animates. Reduced motion, a motion toggle, Skip intro and no-JavaScript all
 * fall back to the poster with the full text.
 */

type Range = readonly [number, number];
export type HeroBeat = { title: string; description?: string; in: Range; out?: Range };

export type CinematicHeroProps = {
  title: string;
  description: string;
  poster: string;
  media: HeroMedia;
  beats: readonly HeroBeat[];
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  ticks: readonly string[];
  skipTo: string;
  focalPoint?: { x: number; y: number };
};

export function CinematicHero({
  title,
  description,
  poster,
  media,
  beats,
  primary,
  secondary,
  ticks,
  skipTo,
  focalPoint,
}: CinematicHeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const titleId = useId();
  const focalX = focalPoint?.x ?? 0.5;
  const focalY = focalPoint?.y ?? 0.5;
  const external = /^https?:/.test(primary.href);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const controller = mountScrollHero(root, {
      media,
      header: null,
      focalPoint: { x: focalX, y: focalY },
      smoothingMs: 65,
      headerThreshold: 8,
      startupTimeoutMs: 12000,
    });
    return () => controller.destroy();
  }, [media, beats, focalX, focalY]);

  return (
    <section ref={rootRef} id="hero" className="ch-hero stage-dark" aria-labelledby={titleId}>
      <div className="ch-stage" data-hero-stage>
        <div className="ch-art" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- the poster must match the first canvas frame exactly */}
          <img
            className="ch-poster"
            src={poster}
            alt=""
            style={{ objectPosition: `${focalX * 100}% ${focalY * 100}%` }}
            fetchPriority="high"
            decoding="async"
          />
          <canvas className="ch-media ch-canvas" data-hero-canvas />
          <video className="ch-media ch-video" data-hero-video muted playsInline preload="none" tabIndex={-1} />
          <div className="ch-shade" />
        </div>

        <div className="ch-copy">
          <div className="ch-summary">
            <h1 id={titleId}>{title}</h1>
            <p>{description}</p>
            <ol className="ch-transcript" aria-label="The story in five steps">
              {beats.slice(0, -1).map((beat) => (
                <li key={beat.title}>
                  <h2>{beat.title}</h2>
                  {beat.description ? <p>{beat.description}</p> : null}
                </li>
              ))}
            </ol>
          </div>
          <div className="ch-beats" aria-hidden="true">
            {beats.map((beat) => (
              <div
                className="ch-beat"
                key={beat.title}
                data-hero-beat
                data-in-start={beat.in[0]}
                data-in-end={beat.in[1]}
                data-out-start={beat.out?.[0]}
                data-out-end={beat.out?.[1]}
              >
                <p className="ch-beat-title">{beat.title}</p>
                {beat.description ? <p className="ch-beat-description">{beat.description}</p> : null}
              </div>
            ))}
          </div>
        </div>

        <div className="ch-footer">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={primary.href}
                rel={external ? "noopener" : undefined}
                className="ember-cta inline-flex h-12 items-center gap-2.5 rounded-xl pr-4 pl-5 text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                {primary.label}
              </a>
              <Link
                href={secondary.href}
                className="group inline-flex h-12 items-center gap-2 rounded-xl bg-foreground/[0.1] pr-4 pl-5 text-[15px] font-medium text-foreground backdrop-blur transition-colors hover:bg-foreground/[0.16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {secondary.label}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </div>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-foreground/75">
              {ticks.map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-accent" strokeWidth={2.5} aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="ch-controls">
            <a className="ch-skip" data-hero-skip href={`#${skipTo}`}>
              Skip intro<span aria-hidden="true">↓</span>
            </a>
            <button className="ch-toggle" data-hero-toggle type="button" aria-pressed="true" hidden>
              Motion on
            </button>
          </div>
        </div>
        <p className="ch-sr-only" data-hero-status role="status" aria-live="polite" aria-atomic="true" />
      </div>
    </section>
  );
}
