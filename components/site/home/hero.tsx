import Link from "next/link";
import { home } from "@/content/site";
import { hasMedia, MediaImage } from "../media";
import { HeroVideo } from "./hero-video";

export function Hero() {
  const h = home.hero;
  return (
    <section
      data-hero
      className="relative h-[100svh] min-h-[560px] overflow-hidden bg-night text-night-ink"
    >
      <div data-hero-media className="absolute inset-0 overflow-hidden will-change-transform">
        <MediaImage file={h.image.file} alt={h.image.alt} sizes="100vw" priority />
        <HeroVideo
          mp4={hasMedia(h.video.mp4) ? h.video.mp4 : null}
          webm={hasMedia(h.video.webm) ? h.video.webm : null}
        />
        <div aria-hidden className="hero-scrim absolute inset-0" />
        <div aria-hidden data-hero-shade className="absolute inset-0 bg-night opacity-0" />
        <div aria-hidden className="grain absolute inset-0" />
      </div>
      <div
        data-hero-copy
        className="relative mx-auto flex h-full max-w-6xl flex-col justify-end gap-6 px-6 pb-32 md:pb-24"
      >
        <p className="t-label opacity-80">{h.label}</p>
        <h1 className="t-display">
          {h.headline.map((line) => (
            <span key={line} data-mask-line className="block overflow-hidden pb-[0.06em]">
              <span className="block">{line}</span>
            </span>
          ))}
        </h1>
        <p className="measure max-w-[34rem] text-[17px] opacity-90 md:text-[19px]">{h.intro}</p>
        <div className="flex flex-wrap gap-6">
          {h.links.map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              prefetch={false}
              data-magnetic={i === 0 ? "" : undefined}
              className={
                i === 0
                  ? "btn-sheen rounded-pill bg-accent px-6 py-3 font-medium text-accent-ink"
                  : "py-3 font-medium underline-offset-4 hover:underline"
              }
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
