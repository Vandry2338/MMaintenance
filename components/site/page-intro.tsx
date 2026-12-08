import { MediaImage } from "./media";

/**
 * Inner-page header in the Imageworks style: mono eyebrow, large serif title, and the page's own
 * photograph in a rounded panel, so every page opens differently while staying one brand.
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
    <section className="relative overflow-hidden bg-bg px-6 pb-16 pt-28 md:pb-24 md:pt-36">
      <div aria-hidden className="ember-glow pointer-events-none absolute -left-1/4 -top-56 h-[40rem] w-[90%]" />
      <div
        className={`relative mx-auto grid max-w-6xl gap-10 ${image ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end" : ""}`}
      >
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-ink-muted">{label}</p>
          <h1 className="mt-4 max-w-3xl font-serif text-[clamp(2.75rem,6vw,5.25rem)] leading-[1] tracking-[-0.025em] text-balance">
            {title}
          </h1>
          {intro ? (
            <p className="mt-6 max-w-xl text-[17px] leading-7 text-pretty text-ink-muted md:text-[19px] md:leading-8">
              {intro}
            </p>
          ) : null}
        </div>
        {image ? (
          <div className="relative aspect-[16/11] overflow-hidden rounded-2xl bg-surface-warm shadow-card">
            <MediaImage file={image.file} alt={image.alt} sizes="(min-width: 1024px) 50vw, 100vw" priority />
          </div>
        ) : null}
      </div>
    </section>
  );
}
