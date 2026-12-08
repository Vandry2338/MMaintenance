import { Reveal } from "@/components/iw/reveal";
import { SectionHeading } from "@/components/iw/section-heading";
import { Rail } from "@/components/templates/rail";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/**
 * React Bits "Cloudlight" template, Security section: grey panels that each hold a small,
 * honest slice of the product UI, with a bold lead and a sentence underneath.
 */
export const PANEL = "w-full rounded-xl border border-border bg-background p-3 text-[13px] shadow-[var(--shadow-card)]";
export const ROW = "flex min-h-8 items-center gap-2.5 px-1.5 py-1";
export const PILL = "rounded-md bg-muted px-2 py-0.5 text-xs font-medium whitespace-nowrap";

export function PanelHeader({ icon: Icon, title, meta }: { icon: LucideIcon; title: string; meta?: string }): ReactNode {
  return (
    <div className={`${ROW} mb-1`}>
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-foreground text-background">
        <Icon className="h-3.5 w-3.5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1 truncate font-semibold">{title}</span>
      {meta ? <span className="text-xs text-muted-foreground">{meta}</span> : null}
    </div>
  );
}

export function ScenePanels({
  id,
  title,
  intro,
  cards,
  columns = 4,
}: {
  id: string;
  title: ReactNode;
  intro?: string;
  cards: { scene: ReactNode; lead: string; body: string }[];
  columns?: 2 | 3 | 4;
}): ReactNode {
  return (
    <Rail aria-labelledby={id} divider>
      <div className="px-6 pt-20 pb-20 sm:px-10 md:pt-24">
        <SectionHeading id={id} title={title} description={intro} />
        <ul className={`mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 md:mt-16 ${columns === 4 ? "lg:grid-cols-4" : columns === 3 ? "lg:grid-cols-3" : ""}`}>
          {cards.map(({ scene, lead, body }, i) => (
            <li key={lead}>
              <Reveal inView delay={0.07 * i} y={24} className="h-full">
                <div aria-hidden className="flex h-[260px] items-center justify-center overflow-hidden rounded-2xl bg-muted p-5 sm:p-8">
                  {scene}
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
