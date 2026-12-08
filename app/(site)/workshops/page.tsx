import type { Metadata } from "next";
import { MediaImage } from "@/components/site/media";
import { OfferCard } from "@/components/site/offer-card";
import { PageIntro } from "@/components/site/page-intro";
import { offersIn } from "@/content/catalogue";
import { workshopCalendar, workshopsPage as w } from "@/content/pages";

export const metadata: Metadata = { title: "Workshops", description: w.intro };

export default function WorkshopsPage() {
  return (
    <>
      <PageIntro label={w.label} title={w.title} intro={w.intro} image={{ file: "services/workshops.png", alt: "Residents at a homeowner workshop" }} />
      <section className="bg-bg px-6 py-[72px] md:py-[120px]">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2">
          <div>
            <h2 className="t-h2">This year</h2>
            <ol className="mt-8 divide-y divide-line rounded-lg border border-line bg-surface">
              {workshopCalendar.map((c) => (
                <li key={c.when} className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:gap-6">
                  <span className="t-label w-44 shrink-0 pt-0.5 text-ink-muted">{c.when}</span>
                  <span className="text-[17px]">{c.topic}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-night lg:aspect-auto">
            <MediaImage
              file="services/workshops.png"
              alt="Residents at a homeowner workshop on inverters and batteries"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
        </div>
      </section>
      <section className="bg-surface-warm px-6 py-[72px] md:py-[120px]">
        <div className="mx-auto max-w-6xl">
          <h2 className="t-h2">Learn your home</h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {offersIn("learn").map((o) => (
              <li key={o.handle}>
                <OfferCard offer={o} size="sm" />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
