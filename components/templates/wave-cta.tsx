import { WaveCanvas } from "@/components/templates/wave-canvas";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

/** React Bits "Cloudlight" template, Final CTA: a rounded black stage with the wave shader. */
export function WaveCta({
  id,
  title,
  body,
  href,
  label,
}: {
  id: string;
  title: ReactNode;
  body?: string;
  href: string;
  label: string;
}): ReactNode {
  return (
    <section aria-labelledby={id} className="mx-auto w-full max-w-[calc(1200px+6rem)] px-5 py-20 sm:px-12">
      <div className="stage-dark relative isolate h-[460px] overflow-hidden rounded-[1.5rem]">
        <WaveCanvas />
        <div aria-hidden className="wave-cta-dots pointer-events-none absolute inset-0" />
        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] border border-border" />
        <div className="relative z-[1] flex h-full flex-col items-center justify-center px-5 text-center">
          <h2 id={id} className="max-w-3xl font-display text-[2rem] leading-[1.08] text-balance sm:text-[2.5rem] md:text-[3.25rem]">
            {title}
          </h2>
          {body ? <p className="mt-5 max-w-lg text-[15px] leading-7 text-muted-foreground sm:text-base">{body}</p> : null}
          <Link
            href={href}
            className="ember-cta group mt-8 inline-flex h-12 items-center gap-2 rounded-xl pr-4 pl-5 text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"
          >
            {label}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
