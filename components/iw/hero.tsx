"use client";

import { DotField } from "@/components/iw/dot-field";
import { ImageArc } from "@/components/iw/image-arc";
import { Reveal } from "@/components/iw/reveal";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useCallback, useState, type ReactNode } from "react";

/**
 * The React Bits Imageworks hero: an arc of our Midstream photographs settles in 3D over a
 * dot field, then the headline and call to action reveal. Copy is the hook we agreed:
 * "Never chase a contractor again."
 */
export function Hero({ whatsapp }: { whatsapp: string | null }): ReactNode {
  const [arcSettled, setArcSettled] = useState(false);
  const onSettled = useCallback(() => setArcSettled(true), []);

  return (
    <section
      id="hero"
      aria-label="Hero"
      className="stage-dark relative grid min-h-[100dvh] grid-rows-[1fr_auto_calc(var(--u)*12)_auto_1fr] [overflow-x:clip] [--u:2.2vw] sm:[--u:1.5vw] lg:[--u:min(1vw,16px)]"
    >
      <DotField stageId="hero-stage" />
      <ImageArc stageId="hero-stage" onSettled={onSettled} />

      <div className="relative z-10 row-start-2 flex flex-col items-center justify-end px-5 pb-[calc(var(--u)*3.5)] sm:pb-[calc(var(--u)*3)]">
        <Reveal when={arcSettled} y={10} scale={0.9} duration={1.1}>
          <p className="mb-4 text-center font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase sm:text-xs">
            Home maintenance · Midstream Estate
          </p>
        </Reveal>
        <Reveal when={arcSettled} y={10} scale={0.75} duration={1.1}>
          <h1 className="text-center font-serif text-[min(2.75rem,11vw)] leading-[1.0] tracking-[-0.02em] text-foreground sm:text-[4rem] lg:text-[5.25rem]">
            Never chase a contractor{" "}
            <br />
            <em className="ember-text pr-1">again.</em>
          </h1>
        </Reveal>
      </div>

      <div id="hero-stage" className="row-start-3" />

      <div className="relative z-10 row-start-4 flex flex-col items-center px-5 pt-[calc(var(--u)*2.5)] text-center sm:pt-[calc(var(--u)*3)]">
        <Reveal when={arcSettled} y={10} scale={0.75} duration={1.1}>
          <p className="max-w-[30rem] text-[15px] leading-6 text-pretty text-foreground/80 sm:text-base sm:leading-7">
            <span className="text-foreground">One WhatsApp.</span> A vetted, insured pro, cleared at
            your gate. Fixed prices, before and after photos, and you pay only when it&rsquo;s done.
          </p>
        </Reveal>
        <Reveal when={arcSettled} delay={0.1} y={10} scale={0.75} duration={1.1} className="mt-7">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={whatsapp ?? "/contact"}
              rel="noopener"
              className="ember-cta group inline-flex h-12 items-center gap-2.5 rounded-xl pr-4 pl-5 text-[15px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden />
              WhatsApp a photo
            </a>
            <Link
              href="/services"
              className="group inline-flex h-12 items-center gap-2 rounded-xl bg-foreground/[0.06] pr-4 pl-5 text-[15px] font-medium text-foreground transition-colors hover:bg-foreground/[0.1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Book a service
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
        </Reveal>
        <Reveal when={arcSettled} delay={0.18} y={8} duration={1.1} className="mt-6">
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-[13px] text-muted-foreground">
            {["Insured pros", "Gate-registered", "Pay on sign-off"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-accent" strokeWidth={2.5} aria-hidden />
                {t}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
