import type { TermsSection } from "@/content/terms";
import { PageIntro } from "./page-intro";

/** A plain-language terms page: intro on a black stage, then numbered sections. */
export function TermsDocument({
  label,
  doc,
}: {
  label: string;
  doc: { title: string; updated: string; intro: string; sections: TermsSection[] };
}) {
  return (
    <>
      <PageIntro label={label} title={doc.title} intro={doc.intro} />
      <section className="bg-bg px-6 py-16 md:py-24">
        <div className="mx-auto max-w-3xl">
          <p className="t-label text-ink-muted">Last updated {doc.updated}</p>
          <ol className="mt-10 flex flex-col gap-10">
            {doc.sections.map((s, i) => (
              <li key={s.title} className="grid gap-3 md:grid-cols-[3rem_1fr]">
                <span className="font-mono text-sm text-accent">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h2 className="font-display text-2xl">{s.title}</h2>
                  {s.body.map((p) => (
                    <p key={p} className="mt-3 text-[17px] leading-7 text-ink-muted">
                      {p}
                    </p>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
