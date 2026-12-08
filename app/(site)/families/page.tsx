import { Check, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { MediaImage } from "@/components/site/media";
import { OfferCard } from "@/components/site/offer-card";
import { PageIntro } from "@/components/site/page-intro";
import { offersIn } from "@/content/catalogue";
import { familiesPage as f } from "@/content/pages";

export const metadata: Metadata = { title: "Families and kids", description: f.intro };

export default function FamiliesPage() {
  return (
    <>
      <PageIntro label={f.label} title={f.title} intro={f.intro} image={{ file: "services/study-corner.png", alt: "A built-in study corner with a desk lamp and shelves" }} />
      <section className="bg-bg px-6 py-[72px] md:py-[120px]">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2 lg:items-center">
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-night">
            <MediaImage
              file="services/child-safe.png"
              alt="A cupboard lock being fitted in a family kitchen"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
          <div>
            <h2 className="t-h2">{f.checklistTitle}</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {f.checklist.map((c) => (
                <li key={c} className="flex gap-2">
                  <Check aria-hidden className="mt-1 size-4 shrink-0 text-accent" strokeWidth={2} />
                  {c}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-ink-muted">
              You get the list, what we found and a fixed price for each fix. The check is included
              every year in the Family membership.
            </p>
          </div>
        </div>
      </section>
      <section
        aria-labelledby="fam-products"
        className="bg-surface-warm px-6 py-[72px] md:py-[120px]"
      >
        <div className="mx-auto max-w-6xl">
          <h2 id="fam-products" className="t-h2">
            For families
          </h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {offersIn("family").map((o) => (
              <li key={o.handle}>
                <OfferCard offer={o} size="sm" />
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="bg-bg px-6 py-[72px] md:py-[120px]">
        <div className="mx-auto max-w-3xl rounded-lg border border-line bg-surface p-6 md:p-8">
          <h2 className="t-h3 flex items-center gap-2">
            <ShieldCheck aria-hidden className="size-6 text-accent" strokeWidth={1.75} />
            {f.safeguardsTitle}
          </h2>
          <ul className="mt-4 flex flex-col gap-2 text-ink-muted">
            {f.safeguards.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
