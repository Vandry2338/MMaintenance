import { MediaImage } from "./media";

/**
 * Inner-page header: the page's own photograph full-bleed on a black stage, a dark scrim for
 * legibility, an amber mono eyebrow and a large headline. Without a photograph it is a plain
 * black stage with the amber glow.
 */
export function PageIntro({
  label,
  title,
  intro,
  image,
}: {
  label: string;
  title: string;
  intro?: string;
  image?: { file: string; alt: string };
}) {
  return (
    <section className="stage-dark relative isolate flex min-h-[72svh] items-end overflow-hidden px-6 pb-14 pt-32 md:min-h-[78svh] md:pb-20">
      {image ? (
        <>
          <div className="absolute inset-0 -z-10">
            <MediaImage file={image.file} alt={image.alt} sizes="100vw" priority />
          </div>
          <div aria-hidden className="page-intro-scrim absolute inset-0 -z-10" />
        </>
      ) : (
        <div aria-hidden className="ember-glow pointer-events-none absolute -left-1/4 -top-56 -z-10 h-[40rem] w-[90%]" />
      )}
      <div className="mx-auto w-full max-w-6xl">
        <p className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.18em] text-accent">
          <span aria-hidden className="size-1.5 rounded-full bg-accent" />
          {label}
        </p>
        <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.75rem,6.4vw,5.75rem)] leading-[0.98] text-balance">
          {title}
        </h1>
        {intro ? (
          <p className="mt-6 max-w-xl text-[17px] leading-7 text-pretty text-ink-muted md:text-[19px] md:leading-8">
            {intro}
          </p>
        ) : null}
      </div>
    </section>
  );
}
