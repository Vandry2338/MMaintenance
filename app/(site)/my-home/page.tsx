import type { Metadata } from "next";
import Link from "next/link";
import { MediaImage } from "@/components/site/media";
import { PageIntro } from "@/components/site/page-intro";
import { whatsappHref } from "@/components/site/whatsapp";
import { myHomePage as m } from "@/content/pages";

export const metadata: Metadata = { title: "My home record", description: m.intro };

export default function MyHomePage() {
  const wa = whatsappHref();
  return (
    <>
      <PageIntro label={m.label} title={m.title} intro={m.intro} image={{ file: "services/home-manual.png", alt: "An open home manual with keys and a gate remote" }} />
      <section className="bg-bg px-6 py-[72px] md:py-[120px]">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2 lg:items-center">
          <ol className="flex flex-col gap-4">
            {m.steps.map((s, i) => (
              <li key={s} className="flex gap-4 rounded-lg border border-line bg-surface p-5">
                <span className="t-num grid size-9 shrink-0 place-items-center rounded-pill bg-night text-night-ink">
                  {i + 1}
                </span>
                <span className="pt-1 text-[17px]">{s}</span>
              </li>
            ))}
            <li className="flex flex-wrap gap-3 pt-2">
              <a
                href={wa ?? "/contact"}
                rel="noopener"
                className="inline-flex h-12 items-center rounded-pill bg-accent px-6 font-medium text-accent-ink"
              >
                Send me my link
              </a>
              <Link
                href="/services"
                className="inline-flex h-12 items-center rounded-pill border border-line bg-surface px-6 font-medium"
              >
                Book a first job
              </Link>
            </li>
          </ol>
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-night">
            <MediaImage
              file="services/home-manual.png"
              alt="An open home manual with a floor plan, keys and a gate remote"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
        </div>
      </section>
    </>
  );
}
