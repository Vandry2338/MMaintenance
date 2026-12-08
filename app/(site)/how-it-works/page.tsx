import type { Metadata } from "next";
import { MediaImage } from "@/components/site/media";
import { PageIntro } from "@/components/site/page-intro";
import { home, howItWorks } from "@/content/site";

export const metadata: Metadata = { title: "How it works" };

export default function HowItWorksPage() {
  return (
    <>
      <PageIntro label={howItWorks.label} title={howItWorks.title} intro={howItWorks.intro} image={{ file: "film-2-message.png", alt: "A hand photographing a leak from a ceiling light" }} />
      <section aria-labelledby="steps-title" className="bg-bg px-6 py-[72px] md:py-[120px]">
        <div className="mx-auto max-w-6xl">
          <h2 id="steps-title" className="sr-only">
            The four steps
          </h2>
          <ol className="flex flex-col gap-16">
            {home.story.steps.map((step, i) => (
              <li
                key={step.title}
                data-reveal
                className="grid items-center gap-6 md:grid-cols-2 md:gap-12"
              >
                <div
                  className={`relative aspect-[3/2] overflow-hidden rounded-lg bg-night ${i % 2 ? "md:order-2" : ""}`}
                >
                  <MediaImage
                    file={step.image.file}
                    fallback={(step.image as { fallback?: string }).fallback}
                    alt={step.image.alt}
                    sizes="(min-width: 768px) 50vw, 100vw"
                  />
                </div>
                <div>
                  <p className="t-label text-ink-muted">
                    Step {i + 1} of {home.story.steps.length}
                  </p>
                  <h3 className="t-h2 mt-3">{step.title}</h3>
                  <p className="measure mt-4 text-ink-muted">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section aria-labelledby="faq-title" className="bg-surface-warm px-6 py-[72px] md:py-[120px]">
        <div className="mx-auto max-w-3xl">
          <h2 id="faq-title" className="t-h2">
            Questions
          </h2>
          <dl className="mt-8 flex flex-col divide-y divide-line border-y border-line">
            {howItWorks.faq.map((item) => (
              <div key={item.q} className="py-6">
                <dt className="t-h3">{item.q}</dt>
                <dd className="mt-2 text-ink-muted">{item.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
