import { DotField } from "@/components/iw/dot-field";
import { ImageHelix } from "@/components/iw/image-helix";
import { Reveal } from "@/components/iw/reveal";
import { ArrowRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

/** The template's closing helix of photographs, with our one ask. */
export function FinalCta({ whatsapp }: { whatsapp: string | null }): ReactNode {
  return (
    <section
      aria-labelledby="cta-heading"
      className="stage-dark relative overflow-hidden pt-[14rem] pb-32 sm:pt-[25rem] sm:pb-40"
    >
      <DotField stageId="cta-copy" alpha={0.6} />
      <ImageHelix stageId="cta-heading" />
      <div id="cta-copy" className="relative mx-auto max-w-[1440px] px-4 text-center sm:px-6">
        <Reveal inView y={12} scale={0.96} duration={1}>
          <div id="cta-stage">
            <h2
              id="cta-heading"
              className="mx-auto max-w-4xl font-serif text-[clamp(2.75rem,5.6vw,4.75rem)] leading-[1.0] tracking-[-0.025em] text-balance"
            >
              Your home,
              <br className="hidden sm:block" /> <em className="ember-text pr-1">looked after.</em>
            </h2>
          </div>
        </Reveal>
        <Reveal inView delay={0.1} y={12} scale={0.96} duration={1}>
          <p className="mx-auto mt-7 max-w-md text-[15px] leading-7 text-muted-foreground sm:text-base">
            Send a photo of what needs fixing. We&rsquo;ll send someone insured, registered at your
            gate and paid only when you sign off.
          </p>
        </Reveal>
        <Reveal
          inView
          delay={0.18}
          y={12}
          scale={0.96}
          duration={1}
          className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <a
            href={whatsapp ?? "/contact"}
            rel="noopener"
            className="ember-cta group inline-flex h-12 items-center justify-center gap-2.5 rounded-xl pr-4 pl-5 text-[15px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            Send a photo on WhatsApp
          </a>
          <Link
            href="/services"
            className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-foreground/[0.06] px-5 text-[15px] font-medium text-foreground transition-colors hover:bg-foreground/[0.1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Book a service
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
