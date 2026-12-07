import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/site/page-intro";
import { ServiceImage } from "@/components/site/service-image";
import { services as copy } from "@/content/site";
import { listServices } from "@/lib/shopify";
import type { ServiceCard } from "@/lib/shopify/map";

export const metadata: Metadata = { title: "Services" };
// Rendered per request so a failed catalogue load is never baked in; the Shopify fetch itself is cached for 5 minutes.
export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  let list: ServiceCard[] | null = null;
  try {
    list = await listServices();
  } catch (error) {
    console.error("Could not load services", error);
  }
  return (
    <>
      <PageIntro label={copy.label} title={copy.title} intro={copy.intro} />
      <section aria-labelledby="services-list" className="bg-bg px-6 py-[72px] md:py-[120px]">
        <div className="mx-auto max-w-6xl">
          <h2 id="services-list" className="sr-only">
            All services
          </h2>
          {list === null ? (
            <p role="status">{copy.unavailable}</p>
          ) : list.length === 0 ? (
            <p>{copy.empty}</p>
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((s) => (
                <li key={s.handle}>
                  <Link
                    href={`/services/${s.handle}`}
                    className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface transition-[transform,box-shadow] duration-[var(--dur-app)] md:hover:-translate-y-0.5 md:hover:shadow-sm"
                  >
                    <div className="relative aspect-[3/2] bg-night">
                      <ServiceImage
                        service={s}
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-2 p-5">
                      <p className="t-small text-ink-muted">{s.trade}</p>
                      <h3 className="t-h3">{s.title}</h3>
                      <p className="t-num mt-auto pt-2 text-xl">{s.priceLabel}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
