import { Reveal } from "@/components/iw/reveal";
import { SectionHeading } from "@/components/iw/section-heading";
import { offersIn, priceLabel } from "@/content/catalogue";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

/** The fixed-price repair menu as a two-column price list, in the template's panel style. */
export function Repairs(): ReactNode {
  const repairs = offersIn("repairs").filter((o) => o.price.kind !== "quote");
  const trades = Array.from(new Set(repairs.map((o) => o.trade)));
  const half = Math.ceil(trades.length / 2);
  const columns = [trades.slice(0, half), trades.slice(half)];
  return (
    <section id="repairs" aria-labelledby="repairs-heading" className="scroll-mt-20 py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
        <SectionHeading
          id="repairs-heading"
          title={
            <>
              Twenty repairs. <em className="ember-text">One price each.</em>
            </>
          }
          description="No call-out surprises and nothing added at the end. Bigger jobs, like painting, are quoted in writing first."
          aside={
            <Link href="/services" className="inline-flex h-11 items-center rounded-xl border border-border px-4 text-sm font-medium hover:bg-muted">
              All services
            </Link>
          }
        />
        <Reveal inView y={24} className="mt-12 lg:mt-14">
          <div className="grid gap-x-12 rounded-2xl border border-border bg-muted p-6 sm:p-8 lg:grid-cols-2 lg:p-10">
            {columns.map((col, ci) => (
              <div key={ci} className="flex flex-col gap-8">
                {col.map((trade) => (
                  <div key={trade}>
                    <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">{trade}</p>
                    <ul className="mt-2">
                      {repairs
                        .filter((o) => o.trade === trade)
                        .map((o) => (
                          <li key={o.handle} className="border-b border-border last:border-0">
                            <Link
                              href={`/services/${o.handle}`}
                              className="group flex items-baseline justify-between gap-4 py-3 text-[15px] sm:text-base"
                            >
                              <span className="flex items-center gap-1.5">
                                {o.title}
                                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                              </span>
                              <span className="shrink-0 font-serif text-xl tabular-nums">{priceLabel(o.price)}</span>
                            </Link>
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
