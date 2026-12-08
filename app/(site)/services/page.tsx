import type { Metadata } from "next";
import Link from "next/link";
import { OfferCard } from "@/components/site/offer-card";
import { PageIntro } from "@/components/site/page-intro";
import { categories, categoryOrder, offersIn } from "@/content/catalogue";
import { services as copy } from "@/content/site";

export const metadata: Metadata = { title: "Services" };

export default function ServicesPage() {
  return (
    <>
      <PageIntro label={copy.label} title={copy.title} intro={copy.intro} image={{ file: "services/plumbing-geysers.png", alt: "A plumber replacing a valve on a geyser" }} />
      <nav
        aria-label="Service categories"
        className="sticky top-[4.5rem] z-20 border-b border-line bg-bg/90 px-4 py-3 backdrop-blur sm:top-[5rem] sm:px-6"
      >
        <ul className="mx-auto flex max-w-6xl gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {categoryOrder.map((key) => (
            <li key={key} className="shrink-0">
              <a
                href={`#${key}`}
                className="inline-flex h-9 items-center rounded-pill border border-line bg-surface px-4 text-sm font-medium hover:border-ink"
              >
                {categories[key].short}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {categoryOrder.map((key, i) => {
        const cat = categories[key];
        const list = offersIn(key);
        return (
          <section
            key={key}
            id={key}
            aria-labelledby={`${key}-title`}
            className={`scroll-mt-16 px-6 py-[64px] md:py-[96px] ${i % 2 ? "bg-surface-warm" : "bg-bg"}`}
          >
            <div className="mx-auto max-w-6xl">
              <p className="t-label text-ink-muted">
                {String(i + 1).padStart(2, "0")} / {cat.short}
              </p>
              <h2 id={`${key}-title`} className="t-h2 mt-3">
                {cat.title}
              </h2>
              <p className="measure mt-3 text-ink-muted">{cat.intro}</p>
              {key === "membership" ? (
                <Link
                  href="/membership"
                  className="mt-4 inline-block font-medium text-accent underline-offset-4 hover:underline"
                >
                  Compare the plans
                </Link>
              ) : null}
              <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((o) => (
                  <li key={o.handle}>
                    <OfferCard offer={o} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      })}
    </>
  );
}
