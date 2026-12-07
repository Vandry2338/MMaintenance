/** Dark header band for inner pages, so the floating glass navigation sits over a dark surface. */
export function PageIntro({
  label,
  title,
  intro,
}: {
  label: string;
  title: string;
  intro?: string;
}) {
  return (
    <section className="grain bg-night px-6 pb-[72px] pt-36 text-night-ink md:pb-[96px] md:pt-44">
      <div className="mx-auto max-w-6xl">
        <p className="t-label opacity-70">{label}</p>
        <h1 className="t-h1 mt-3 max-w-3xl">{title}</h1>
        {intro ? (
          <p className="measure mt-5 text-[17px] opacity-90 md:text-[19px]">{intro}</p>
        ) : null}
      </div>
    </section>
  );
}
