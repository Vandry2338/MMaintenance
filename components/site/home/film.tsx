import { Check, MessageCircle } from "lucide-react";
import Link from "next/link";
import { home } from "@/content/site";
import { hasMedia, MediaImage } from "../media";
import { whatsappHref } from "../whatsapp";
import { FilmController } from "./film-controller";
import { HeroVideo } from "./hero-video";

const f = home.film;

/**
 * The home page scroll film (DESIGN.md section 1).
 *
 * Without JavaScript, or with reduced motion, it is a plain column of full-screen scenes:
 * the hook, then one scene per step, each with its word and its card. With motion,
 * FilmController turns the section into a tall track with a sticky stage, and scroll
 * position alone picks the scene (the SiteScape CinematicHero approach).
 * The chat, checks and job card are real HTML over the photographs, so their text stays
 * sharp, translatable and readable by screen readers. Each scene can take a video clip
 * later: put public/media/film/<key>.mp4 next to the still.
 */
export function Film() {
  const wa = whatsappHref();
  return (
    <section
      data-film
      aria-label="How it works, in one scroll"
      className="film bg-night text-night-ink"
    >
      <div data-film-stage className="film-stage">
        <div data-film-scene className="film-scene">
          <Media
            file={f.hook.image.file}
            alt={f.hook.image.alt}
            focus={f.hook.image.focus}
            video="hook"
            priority
          />
          <div aria-hidden className="film-scrim film-scrim--hook" />
          <div
            data-film-copy
            className="film-hook mx-auto flex h-full max-w-6xl flex-col justify-end px-6"
          >
            <p className="t-label opacity-80">{f.hook.label}</p>
            <h1 className="t-display mt-4 max-w-[16ch]">
              <span data-mask-line className="block overflow-hidden pb-[0.06em]">
                <span className="block">{f.hook.headline}</span>
              </span>
            </h1>
            <p className="measure mt-5 max-w-[34rem] text-[17px] opacity-90 md:text-[20px]">
              {f.hook.intro}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {wa ? (
                <a href={wa} rel="noopener" data-magnetic className="btn-sheen film-cta-primary">
                  <MessageCircle aria-hidden className="size-5" strokeWidth={1.75} />
                  {f.hook.primary.label}
                </a>
              ) : (
                <Link href="/contact" data-magnetic className="btn-sheen film-cta-primary">
                  <MessageCircle aria-hidden className="size-5" strokeWidth={1.75} />
                  {f.hook.primary.label}
                </Link>
              )}
              <Link
                href={f.hook.secondary.href}
                prefetch={false}
                className="glass-dark film-cta-secondary"
              >
                {f.hook.secondary.label}
              </Link>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm opacity-85">
              {f.hook.trust.map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Check aria-hidden className="size-4 text-good" strokeWidth={2.25} />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {f.scenes.map((scene) => (
          <div key={scene.key} data-film-scene className="film-scene">
            <Media
              file={scene.image.file}
              alt={scene.image.alt}
              focus={"focus" in scene.image ? scene.image.focus : undefined}
              video={scene.key}
            />
            <div aria-hidden className="film-scrim" />
            <div className="film-content mx-auto h-full max-w-6xl px-6">
              <p data-film-word className="film-word">
                {scene.word}
              </p>
              <div data-film-card className="film-card">
                {scene.key === "message" ? <Chat /> : null}
                {scene.key === "cleared" ? <Checks /> : null}
                {scene.key === "fixed" ? <Fixed /> : null}
                {scene.key === "done" ? <Job /> : null}
              </div>
            </div>
          </div>
        ))}

        <div aria-hidden className="film-rail">
          <span data-film-rail className="film-rail-fill" />
        </div>
        <p aria-hidden data-film-count className="film-count t-label">
          01 / 05
        </p>
        <p aria-hidden className="film-hint t-label">
          Scroll
        </p>
      </div>
      <FilmController />
    </section>
  );
}

function Media({
  file,
  alt,
  video,
  focus,
  priority = false,
}: {
  file: string;
  alt: string;
  video: string;
  focus?: string;
  priority?: boolean;
}) {
  const mp4 = `film/${video}.mp4`;
  const webm = `film/${video}.webm`;
  return (
    <div data-film-media className="absolute inset-0 overflow-hidden">
      <MediaImage file={file} alt={alt} sizes="100vw" priority={priority} objectPosition={focus} />
      <HeroVideo mp4={hasMedia(mp4) ? mp4 : null} webm={hasMedia(webm) ? webm : null} />
    </div>
  );
}

function Chat() {
  const c = f.chat;
  return (
    <div className="glass-dark w-[min(22rem,100%)] rounded-lg p-4 text-[15px]">
      <div className="flex items-center gap-3 border-b border-night-ink/10 pb-3">
        <span
          aria-hidden
          className="grid size-9 place-items-center rounded-pill bg-accent font-display text-xs font-extrabold text-accent-ink"
        >
          EH
        </span>
        <div>
          <p className="font-semibold">{c.business}</p>
          <p className="text-xs opacity-65">{c.status}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-col gap-2.5">
        <div
          data-film-bubble
          className="ml-auto max-w-[85%] rounded-md rounded-br-sm bg-accent p-2.5 text-accent-ink"
        >
          <div className="relative mb-2 aspect-[16/10] overflow-hidden rounded-sm bg-night">
            <MediaImage file={f.scenes[0]!.image.file} alt={c.photoAlt} sizes="12rem" />
          </div>
          <p>{c.me}</p>
          <p className="mt-1 text-right text-[11px] opacity-70">{c.meTime} ✓✓</p>
        </div>
        <div
          data-film-bubble
          className="max-w-[88%] rounded-md rounded-bl-sm bg-night-ink/12 p-2.5"
        >
          <p>{c.them}</p>
          <p className="mt-1 text-right text-[11px] opacity-60">{c.themTime}</p>
        </div>
      </div>
    </div>
  );
}

function Checks() {
  return (
    <div className="glass-dark w-[min(21rem,100%)] rounded-lg px-5 py-4">
      <p className="t-label mb-2 opacity-75">{f.checks.title}</p>
      <ul>
        {f.checks.items.map((item) => (
          <li
            key={item}
            data-film-bubble
            className="flex items-center gap-3 border-t border-night-ink/10 py-2.5 text-[15px] first:border-t-0"
          >
            <span
              aria-hidden
              className="grid size-6 shrink-0 place-items-center rounded-pill bg-good text-accent-ink"
            >
              <Check className="size-3.5" strokeWidth={3} />
            </span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Fixed() {
  return (
    <p className="glass-dark w-[min(21rem,100%)] rounded-lg px-5 py-4 text-[15px]">{f.fixed}</p>
  );
}

function Job() {
  const j = f.job;
  return (
    <div className="glass-light w-[min(22rem,100%)] rounded-lg p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="t-label opacity-60">{j.ref}</span>
        <span className="inline-flex items-center gap-1.5 rounded-pill border border-good/30 bg-good/10 px-2.5 py-0.5 text-[13px] font-medium text-good">
          <span aria-hidden className="size-1.5 rounded-pill bg-good" />
          {j.status}
        </span>
      </div>
      <p className="t-h3 mt-3">{j.title}</p>
      <p className="t-num mt-2 text-3xl">{j.price}</p>
      <p className="mt-1 text-sm opacity-70">{j.note}</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {[
          { label: j.before, file: f.scenes[0]!.image.file },
          { label: j.after, file: f.scenes[2]!.image.file },
        ].map((p) => (
          <div key={p.label} className="relative h-20 overflow-hidden rounded-sm bg-night">
            <MediaImage file={p.file} alt="" sizes="10rem" />
            <span className="t-label absolute bottom-1.5 left-1.5 rounded-sm bg-night/75 px-1.5 py-0.5 text-[10px] text-night-ink">
              {p.label}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-4 rounded-md bg-accent py-3.5 text-center font-semibold text-accent-ink">
        {j.action}
      </p>
      <p className="mt-3 text-center text-[13px] opacity-70">{j.footer}</p>
    </div>
  );
}
