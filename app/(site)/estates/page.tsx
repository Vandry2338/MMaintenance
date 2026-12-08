import type { Metadata } from "next";
import Link from "next/link";
import { MediaImage } from "@/components/site/media";
import { PageIntro } from "@/components/site/page-intro";
import { estatesPage as e } from "@/content/pages";

export const metadata: Metadata = { title: "For estates and HOAs", description: e.intro };

export default function EstatesPage() {
  return (
    <>
      <PageIntro label={e.label} title={e.title} intro={e.intro} image={{ file: "services/standard-designs.png", alt: "A covered patio on a modern estate home" }} />
      <section className="bg-bg px-6 py-[72px] md:py-[120px]">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2 lg:items-center">
          <ul className="grid gap-4 sm:grid-cols-2">
            {e.points.map((p) => (
              <li key={p.title} className="rounded-lg border border-line bg-surface p-5">
                <h2 className="t-h3">{p.title}</h2>
                <p className="mt-2 text-ink-muted">{p.body}</p>
              </li>
            ))}
          </ul>
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-night">
            <MediaImage
              file="home-exterior.png"
              alt="A modern Midstream home at dusk"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
        </div>
        <div className="mx-auto mt-12 max-w-6xl">
          <Link
            href="/contact"
            className="inline-flex h-12 items-center rounded-pill bg-night px-6 font-medium text-night-ink"
          >
            {e.cta}
          </Link>
        </div>
      </section>
    </>
  );
}
