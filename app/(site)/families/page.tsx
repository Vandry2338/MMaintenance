import { CalendarCheck, Check, ClipboardList, ShieldCheck, X } from "lucide-react";
import type { Metadata } from "next";
import { OfferCard } from "@/components/site/offer-card";
import { PageIntro } from "@/components/site/page-intro";
import { CapabilityCards } from "@/components/templates/capability-cards";
import { Rail } from "@/components/templates/rail";
import { PANEL, PanelHeader, PILL, ROW } from "@/components/templates/scene-panels";
import { offerByHandle, offersIn, priceLabel } from "@/content/catalogue";
import { familiesPage as f } from "@/content/pages";
import { membership } from "@/content/site";

export const metadata: Metadata = { title: "Families and kids", description: f.intro };

/** /families uses the React Bits Cloudlight template: rails, tinted capability cards, panels. */
export default function FamiliesPage() {
  const fix = offerByHandle(f.reportFixHandle);
  const plan = membership.plans.find((p) => p.name === "Family");
  const scenes = [
    <div key="list" className={PANEL}>
      <PanelHeader icon={ClipboardList} title={f.checklistTitle} />
      {f.checklist.slice(0, 6).map((c) => (
        <div key={c} className={ROW}>
          <Check className="h-4 w-4 shrink-0 text-accent" aria-hidden />
          <span className="flex-1 truncate">{c}</span>
        </div>
      ))}
    </div>,
    <div key="report" className={PANEL}>
      <PanelHeader icon={ShieldCheck} title="Report" />
      {f.report.map((r) => (
        <div key={r.item} className={ROW}>
          {r.ok ? (
            <Check className="h-4 w-4 shrink-0 text-good" aria-hidden />
          ) : (
            <X className="h-4 w-4 shrink-0 text-bad" aria-hidden />
          )}
          <span className="flex-1 truncate">{r.item}</span>
        </div>
      ))}
      {fix ? (
        <div className="mt-2 flex items-center justify-between rounded-lg bg-muted px-2.5 py-2">
          <span className="truncate font-medium">{fix.title}</span>
          <span className="shrink-0 font-semibold">{priceLabel(fix.price)}</span>
        </div>
      ) : null}
    </div>,
    <div key="plan" className={PANEL}>
      <PanelHeader icon={CalendarCheck} title={plan?.name ?? "Family"} meta={plan?.price ?? undefined} />
      {(plan?.features ?? []).map((x) => (
        <div key={x} className={ROW}>
          <Check className="h-4 w-4 shrink-0 text-accent" aria-hidden />
          <span className="flex-1">{x}</span>
        </div>
      ))}
      <div className={`${ROW} mt-1`}>
        <span className={PILL}>Booked again every year</span>
      </div>
    </div>,
  ];

  return (
    <>
      <PageIntro
        label={f.label}
        title={f.title}
        intro={f.intro}
        image={{ file: "services/child-safe.png", alt: "A cupboard lock being fitted in a family kitchen" }}
      />
      <CapabilityCards
        id="fam-cards"
        title={f.cardsTitle}
        intro={f.cardsIntro}
        cards={f.cards.map((c, i) => ({ ...c, scene: scenes[i] }))}
      />
      <Rail aria-labelledby="fam-products" divider>
        <div className="px-6 py-20 sm:px-10 md:py-24">
          <h2 id="fam-products" className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.02]">
            {f.productsTitle}
          </h2>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {offersIn("family").map((o) => (
              <li key={o.handle}>
                <OfferCard offer={o} size="sm" />
              </li>
            ))}
          </ul>
        </div>
      </Rail>
      <Rail aria-labelledby="fam-safeguards" divider>
        <div className="px-6 py-20 sm:px-10 md:py-24">
          <h2 id="fam-safeguards" className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.05]">
            {f.safeguardsTitle}
          </h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {f.safeguards.map((s) => (
              <li key={s} className="flex gap-3 rounded-2xl bg-muted p-5 text-[15px] leading-6">
                <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" strokeWidth={1.75} />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </Rail>
    </>
  );
}
