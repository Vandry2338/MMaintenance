import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ServiceImage } from "@/components/site/service-image";
import { services as copy } from "@/content/site";
import { getService } from "@/lib/shopify";

// Rendered per request so a failed catalogue load is never baked in; the Shopify fetch itself is cached for 5 minutes.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ handle: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await getService((await params).handle).catch(() => null);
  return { title: service?.title ?? "Service" };
}

export default async function ServicePage({ params }: Props) {
  const service = await getService((await params).handle);
  if (!service) notFound();
  return (
    <section className="bg-bg px-6 pb-[72px] pt-32 md:pb-[120px] md:pt-40">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2 md:items-start">
        <div className="relative aspect-[3/2] overflow-hidden rounded-lg bg-night md:aspect-[4/5]">
          <ServiceImage service={service} sizes="(min-width: 768px) 50vw, 100vw" />
        </div>
        <div className="flex flex-col gap-5">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-ink-muted hover:text-ink"
          >
            <ArrowLeft aria-hidden className="size-4" strokeWidth={1.5} />
            {copy.back}
          </Link>
          <p className="t-label text-ink-muted">{service.trade}</p>
          <h1 className="t-h1">{service.title}</h1>
          <p className="t-num text-4xl">{service.priceLabel}</p>
          <div>
            <h2 className="t-h3">{copy.included}</h2>
            <p className="measure mt-2 text-ink-muted">{service.description}</p>
          </div>
          {service.checkoutUrl ? (
            <a
              href={service.checkoutUrl}
              data-magnetic
              className="btn-sheen inline-flex h-12 w-full items-center justify-center rounded-pill bg-accent px-6 font-medium text-accent-ink sm:w-auto sm:self-start"
            >
              {copy.book}
            </a>
          ) : (
            <p className="font-medium text-ink-muted">{copy.notForSale}</p>
          )}
          <p className="t-small text-ink-muted">{copy.afterBooking}</p>
        </div>
      </div>
    </section>
  );
}
