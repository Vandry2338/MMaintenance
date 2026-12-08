import { Reveal } from "@/components/iw/reveal";
import { SectionHeading } from "@/components/iw/section-heading";
import { offerByHandle, priceLabel } from "@/content/catalogue";
import { photoSrc, type PhotoId } from "@/lib/iw/photos";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";


/** Four packs, each framed at a different aspect ratio like the template's format strip. */
const FRAMES: {
  handle: string;
  photo: PhotoId;
  when: string;
  grow: string;
  aspect: string;
  position: string;
}[] = [
  {
    handle: "storm-ready-pack",
    photo: "services/roof-gutters",
    when: "Before the rains",
    grow: "lg:flex-[1.7777777777777777_1_0%]",
    aspect: "aspect-[16/9]",
    position: "object-[50%_40%]",
  },
  {
    handle: "holiday-home-watch",
    photo: "services/holiday-watch",
    when: "While you're away",
    grow: "lg:flex-[1.0_1_0%]",
    aspect: "aspect-[1/1]",
    position: "object-[50%_50%]",
  },
  {
    handle: "move-in-pack",
    photo: "services/move-in",
    when: "When you move in",
    grow: "lg:flex-[0.8_1_0%]",
    aspect: "aspect-[4/5]",
    position: "object-[60%_50%]",
  },
  {
    handle: "winter-ready-pack",
    photo: "services/plumbing-geysers",
    when: "Before winter",
    grow: "lg:flex-[0.5625_1_0%]",
    aspect: "aspect-[9/16]",
    position: "object-[40%_50%]",
  },
];

export function Formats(): ReactNode {
  return (
    <section aria-labelledby="formats-heading" className="py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
        <SectionHeading
          id="formats-heading"
          title={
            <>
              One visit before the moment <em className="ember-text">that matters.</em>
            </>
          }
          description="Before the rains, before winter, while you're away, when you move in. Each pack covers the whole list in one visit, at one price."
          aside={
            <Link href="/services#packs" className="inline-flex h-11 items-center rounded-xl border border-border px-4 text-sm font-medium hover:bg-muted">
              All packs
            </Link>
          }
        />

        <Reveal inView y={24} className="mt-12 lg:mt-14">
          <ul className="-mx-4 flex [scrollbar-width:none] gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 md:gap-5 lg:mx-0 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
            {FRAMES.map((f) => {
              const o = offerByHandle(f.handle);
              if (!o) return null;
              return (
              <li key={f.handle} className={`min-w-0 flex-none ${f.grow}`}>
                <Link href={`/services/${o.handle}`} className="group flex flex-col">
                  <span
                    className={`relative isolate block h-[180px] w-auto [transform:translateZ(0)] overflow-hidden rounded-2xl bg-muted sm:h-[260px] lg:h-auto lg:w-full ${f.aspect}`}
                  >
                    <Image
                      src={photoSrc(f.photo)}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 40vw, 100vw"
                      className={`object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-[1.03] ${f.position}`}
                    />
                  </span>
                  <span className="mt-4 flex items-baseline justify-between gap-3 text-[15px]">
                    <span className="font-medium">{o.title}</span>
                    <span className="shrink-0 text-muted-foreground tabular-nums">{priceLabel(o.price)}</span>
                  </span>
                  <span className="mt-1 font-mono text-xs uppercase tracking-[0.08em] text-muted-foreground">{f.when}</span>
                </Link>
              </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
