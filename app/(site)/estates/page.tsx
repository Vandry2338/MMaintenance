import { CalendarDays, Camera, Check, Clock, ShieldCheck, X } from "lucide-react";
import type { Metadata } from "next";
import { PageIntro } from "@/components/site/page-intro";
import { Manifesto } from "@/components/templates/manifesto";
import { PANEL, PanelHeader, PILL, ROW, ScenePanels } from "@/components/templates/scene-panels";
import { WaveCta } from "@/components/templates/wave-cta";
import { estatesPage as e, workshopCalendar } from "@/content/pages";

export const metadata: Metadata = { title: "For estates and HOAs", description: e.intro };

/** /estates uses the React Bits Cloudlight template: rails, product panels, manifesto, wave CTA. */
export default function EstatesPage() {
  const s = e.scenes;
  const scenes = [
    <div key="assign" className={`${PANEL} max-w-md`}>
      <PanelHeader icon={ShieldCheck} title={s.assignTitle} />
      {s.assign.map((r) => (
        <div key={r.who} className={ROW}>
          <span className={`h-2 w-2 shrink-0 rounded-full ${r.ok ? "bg-good" : "bg-foreground/20"}`} />
          <span className={`min-w-0 flex-1 truncate ${r.ok ? "" : "text-muted-foreground"}`}>{r.who}</span>
          {r.ok ? <span className={PILL}>{r.note}</span> : <span className="shrink-0 text-[11px] font-medium text-bad">{r.note}</span>}
        </div>
      ))}
    </div>,
    <div key="hours" className={`${PANEL} max-w-md`}>
      <PanelHeader icon={Clock} title={s.hoursTitle} />
      {s.hours.map((h) => (
        <div key={h.slot} className={ROW}>
          {h.ok ? (
            <Check className="h-4 w-4 shrink-0 text-good" aria-hidden />
          ) : (
            <X className="h-4 w-4 shrink-0 text-bad" aria-hidden />
          )}
          <span className={`flex-1 ${h.ok ? "" : "text-muted-foreground"}`}>{h.slot}</span>
        </div>
      ))}
    </div>,
    <div key="record" className={`${PANEL} max-w-md`}>
      <PanelHeader icon={Camera} title={s.recordTitle} />
      {s.record.map((r) => (
        <div key={r} className={ROW}>
          <span className="h-2 w-2 shrink-0 rounded-full bg-accent" />
          <span className="flex-1">{r}</span>
        </div>
      ))}
    </div>,
    <div key="workshops" className={`${PANEL} max-w-md`}>
      <PanelHeader icon={CalendarDays} title={s.workshopTitle} meta="Monthly" />
      {workshopCalendar.slice(0, 3).map((w) => (
        <div key={w.when} className="px-1.5 py-1.5">
          <p className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">{w.when}</p>
          <p className="truncate">{w.topic}</p>
        </div>
      ))}
    </div>,
  ];

  return (
    <>
      <PageIntro
        label={e.label}
        title={e.title}
        intro={e.intro}
        image={{ file: "services/standard-designs.png", alt: "A covered patio on a modern estate home" }}
      />
      <ScenePanels
        id="estate-checks"
        title={e.panelsTitle}
        intro={e.panelsIntro}
        columns={2}
        cards={e.points.map((p, i) => ({ scene: scenes[i], lead: p.title + ".", body: p.body }))}
      />
      <Manifesto id="estate-manifesto" label={e.manifestoLabel} text={e.manifesto} />
      <WaveCta id="estate-cta" title={e.ctaTitle} body={e.ctaBody} href="/contact" label={e.cta} />
    </>
  );
}
