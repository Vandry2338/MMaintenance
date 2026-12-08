import { ArrowLeft, Check, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MediaImage } from "@/components/site/media";
import { BookWithTerms } from "@/components/site/book-with-terms";
import { OfferCard } from "@/components/site/offer-card";
import { whatsappHref } from "@/components/site/whatsapp";
import { categories, offerByHandle, offersIn } from "@/content/catalogue";
import { services as copy } from "@/content/site";
import { checkoutTerms, membershipCheckoutPoints } from "@/content/terms";
import { loadOffer } from "@/lib/offer";

// Rendered per request so a failed checkout lookup is never baked in; the Shopify fetch itself is cached for 5 minutes.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ handle: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const offer = offerByHandle((await params).handle);
  return { title: offer?.title ?? "Service", description: offer?.summary };
}

const AFTER = [
  "Pay on the secure checkout. We hold the payment until you sign off.",
  "You get a private link: add photos, a preferred time and access notes.",
  "We send a contractor whose insurance and gate registration we have checked.",
  "Before and after photos, then you sign off. Only then is the contractor paid.",
];

export default async function ServicePage({ params }: Props) {
  const offer = await loadOffer((await params).handle);
  if (!offer) notFound();
  const wa = whatsappHref();
  const quoteHref = wa
    ? `${wa}?text=${encodeURIComponent(`Hi, I'd like a quote for: ${offer.title}`)}`
    : "/contact";
  const related = offersIn(offer.category)
    .filter((o) => o.handle !== offer.handle)
    .slice(0, 3);
  const isMembership = offer.kind === "membership";
  return (
    <>
      <section className="bg-bg px-6 pb-[64px] pt-28 md:pb-[96px] md:pt-36">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2 md:items-start">
          <div className="relative aspect-[3/2] overflow-hidden rounded-lg bg-night md:sticky md:top-28 md:aspect-[4/5]">
            <MediaImage file={offer.photo ?? offer.image} fallback={offer.image} alt="" sizes="(min-width: 768px) 50vw, 100vw" priority />
          </div>
          <div className="flex flex-col gap-5">
            <Link
              href={`/services#${offer.category}`}
              className="inline-flex items-center gap-2 text-ink-muted hover:text-ink"
            >
              <ArrowLeft aria-hidden className="size-4" strokeWidth={1.5} />
              {categories[offer.category].title}
            </Link>
            <p className="t-label text-ink-muted">{offer.trade}</p>
            <h1 className="t-h1">{offer.title}</h1>
            <p className="measure text-[17px] text-ink-muted md:text-[19px]">{offer.summary}</p>
            <div>
              <p className="t-num text-4xl">{offer.label}</p>
              {offer.bookingFee ? (
                <p className="mt-1 text-[15px] text-ink-muted">{copy.bookingFeeNote}</p>
              ) : null}
            </div>
            <div>
              <h2 className="t-h3">{copy.included}</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {offer.includes.map((item) => (
                  <li key={item} className="flex gap-2">
                    <Check
                      aria-hidden
                      className="mt-1 size-4 shrink-0 text-accent"
                      strokeWidth={2}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              {offer.checkoutUrl ? (
                <BookWithTerms
                  href={offer.checkoutUrl}
                  label={isMembership ? copy.join : copy.book}
                  title={checkoutTerms.title}
                  points={
                    isMembership
                      ? membershipCheckoutPoints
                      : checkoutTerms.points.filter(
                          (p) => offer.bookingFee || !p.includes("booking fee"),
                        )
                  }
                  agree={checkoutTerms.agree}
                  termsLink={checkoutTerms.termsLink}
                />
              ) : null}
              <a
                href={quoteHref}
                rel="noopener"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-pill border border-line bg-surface px-6 font-medium sm:w-auto"
              >
                <MessageCircle aria-hidden className="size-5" strokeWidth={1.75} />
                {offer.checkoutUrl ? "Ask a question" : copy.quote}
              </a>
            </div>
            {offer.kind === "service" ? (
              <ol className="mt-4 flex flex-col gap-3 rounded-lg border border-line bg-surface p-5">
                {AFTER.map((step, i) => (
                  <li key={step} className="flex gap-3">
                    <span className="t-num grid size-7 shrink-0 place-items-center rounded-pill bg-night text-sm text-night-ink">
                      {i + 1}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            ) : null}
          </div>
        </div>
      </section>
      {related.length ? (
        <section
          aria-labelledby="related-title"
          className="bg-surface-warm px-6 py-[64px] md:py-[96px]"
        >
          <div className="mx-auto max-w-6xl">
            <h2 id="related-title" className="t-h2">
              More in {categories[offer.category].short.toLowerCase()}
            </h2>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((o) => (
                <li key={o.handle}>
                  <OfferCard offer={o} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
