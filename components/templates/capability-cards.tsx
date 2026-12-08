import { Reveal } from "@/components/iw/reveal";
import { SectionHeading } from "@/components/iw/section-heading";
import { Rail } from "@/components/templates/rail";
import type { ReactNode } from "react";

/**
 * React Bits "Cloudlight" template, Capabilities section: tall tinted cards with grain, a
 * floating request chip and a slice of UI that lifts on hover; lead and sentence below.
 */
const TINTS = ["tint-amber", "tint-sand", "tint-stone"] as const;

export function CapabilityCards({
  id,
  title,
  intro,
  cards,
}: {
  id: string;
  title: ReactNode;
  intro?: string;
  cards: { chip: string; scene: ReactNode; lead: string; body: string }[];
}): ReactNode {
  return (
    <Rail aria-labelledby={id} divider>
      <div className="px-6 pt-20 pb-20 sm:px-10 md:pt-24">
        <SectionHeading id={id} title={title} description={intro} />
        <ul className="mt-14 grid grid-cols-1 gap-5 md:mt-16 md:grid-cols-3">
          {cards.map(({ chip, scene, lead, body }, i) => (
            <li key={lead}>
              <Reveal inView delay={0.08 * i} y={24} className="group h-full">
                <div
                  aria-hidden
                  className={`grain relative isolate flex h-[360px] flex-col overflow-hidden rounded-2xl px-5 pt-5 text-ink lg:px-6 lg:pt-6 ${TINTS[i % TINTS.length]}`}
                >
                  <div className="relative z-[1] mb-5 inline-block max-w-[88%] self-start rounded-xl border border-line bg-surface px-4 py-2.5 text-[14px] leading-5 font-medium shadow-[var(--shadow-card)]">
                    {chip}
                  </div>
                  <div className="mx-auto w-full shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 lg:w-[90%]">
                    {scene}
                  </div>
                </div>
                <p className="mt-5 px-1 text-[15px] leading-6 text-muted-foreground">
                  <strong className="font-semibold text-foreground">{lead}</strong> {body}
                </p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </Rail>
  );
}
