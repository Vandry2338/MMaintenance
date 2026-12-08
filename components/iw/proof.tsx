import { Reveal } from "@/components/iw/reveal";
import { SectionHeading } from "@/components/iw/section-heading";
import { BadgeCheck, FileCheck2, KeyRound } from "lucide-react";
import type { ReactNode } from "react";

/**
 * In place of the template's benchmarks: the facts the platform enforces, not invented metrics.
 * Same visual language: a muted panel with one big serif figure, a row of three stat cells and
 * a milestone line.
 */

const CHECKS = [
  {
    icon: BadgeCheck,
    title: "Public liability insurance",
    body: "On file, with its expiry date. The day it lapses, the contractor turns red and can't be assigned.",
  },
  {
    icon: FileCheck2,
    title: "Trade registration",
    body: "The registration their trade needs, checked by eye and recorded with its reference.",
  },
  {
    icon: KeyRound,
    title: "Registered at your gate",
    body: "Technician by technician, for your estate. No registration, no job.",
  },
];

const STATS = [
  { value: "20", unit: "", label: "Repairs at one fixed price each" },
  { value: "48", unit: "h", label: "To raise a problem before the contractor is paid" },
  { value: "0", unit: "", label: "Extras added at the end. The price you see is the price you pay" },
];

const STEPS = [
  { title: "WhatsApp a photo", note: "or book online" },
  { title: "Pay on checkout", note: "one fixed price" },
  { title: "Cleared pro arrives", note: "inside estate hours" },
  { title: "Before and after", note: "photos on your record" },
  { title: "You sign off", note: "then they're paid", key: true },
  { title: "Guarantee starts", note: "same fault, free return" },
];

export function Proof(): ReactNode {
  return (
    <section id="checks" aria-labelledby="checks-heading" className="scroll-mt-20 py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
        <SectionHeading
          id="checks-heading"
          title={
            <>
              Checked before anyone <em className="ember-text">is sent.</em>
            </>
          }
          description="The platform refuses to assign a contractor whose papers have expired. It isn't a promise on a page; it is how the software works."
        />

        <Reveal inView y={24} className="mt-12 lg:mt-14">
          <div className="grid gap-10 rounded-2xl border border-border bg-muted p-6 sm:p-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16 lg:p-10">
            <div className="flex flex-col">
              <p className="font-serif text-[5rem] leading-[0.9] tracking-[-0.03em] sm:text-[6.5rem]">3</p>
              <h3 className="mt-6 text-lg font-medium">Checks on every job</h3>
              <p className="mt-2 max-w-sm text-[15px] leading-7 text-muted-foreground">
                Insurance, trade registration and gate registration, checked again on the date of the
                job, not only when the contractor joined.
              </p>
            </div>
            <ul className="grid gap-4 sm:grid-cols-3">
              {CHECKS.map((c) => (
                <li key={c.title} className="flex flex-col rounded-xl bg-background p-5">
                  <c.icon className="h-6 w-6 text-accent" strokeWidth={1.5} aria-hidden />
                  <p className="mt-8 text-[15px] font-medium">{c.title}</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{c.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal inView y={24} delay={0.05} className="mt-4 md:mt-5">
          <ul className="grid grid-cols-1 divide-y divide-border rounded-2xl border border-border bg-background md:grid-cols-3 md:divide-x md:divide-y-0">
            {STATS.map((s) => (
              <li key={s.label} className="p-6 sm:p-8">
                <p className="font-serif text-[3rem] leading-none tracking-[-0.02em]">
                  {s.value}
                  {s.unit ? <span className="text-[0.55em] text-muted-foreground">{s.unit}</span> : null}
                </p>
                <p className="mt-3 max-w-[18rem] text-[15px] text-muted-foreground">{s.label}</p>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal inView y={24} delay={0.05} className="mt-4 md:mt-5">
          <div className="rounded-2xl border border-border bg-muted p-6 sm:p-8 lg:p-10">
            <h3 className="font-serif text-[2rem] leading-[1.05] tracking-[-0.02em]">From photo to signed off.</h3>
            <ol className="mt-10 grid gap-6 sm:grid-cols-3 lg:grid-cols-6 lg:gap-0">
              {STEPS.map((s, i) => (
                <li key={s.title} className="relative lg:pr-4">
                  <span aria-hidden="true" className="absolute top-[5px] right-0 left-3 hidden h-px bg-border lg:block" />
                  <span
                    aria-hidden="true"
                    className={`relative block h-[11px] w-[11px] rounded-full ring-4 ring-muted ${s.key ? "ember-bg" : "bg-foreground"}`}
                  />
                  <p className="mt-4 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <p className={`mt-1 font-serif text-[1.375rem] leading-tight ${s.key ? "ember-text" : ""}`}>{s.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{s.note}</p>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
