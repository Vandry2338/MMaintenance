"use client";

import { SectionHeading } from "@/components/iw/section-heading";
import { useReducedMotion } from "@/lib/iw/motion";
import { photoSrc, type PhotoId } from "@/lib/iw/photos";
import { ArrowUpRight } from "lucide-react";
import { motion, useMotionValue, useSpring, useTransform, useVelocity } from "motion/react";
import { useRef, useState, type MouseEvent, type ReactNode } from "react";

/**
 * React Bits "AI App" template, Features section: large numbered rows; on desktop a photo
 * follows the pointer and tilts with its speed. On phones each row shows its photo inline.
 */
export type FeatureRow = { title: string; body: string; photo: PhotoId };

const SPRING = { stiffness: 200, damping: 24, mass: 0.6 };

export function FeatureRows({
  id,
  title,
  description,
  rows,
}: {
  id: string;
  title: string;
  description?: string;
  rows: readonly FeatureRow[];
}): ReactNode {
  const reduced = useReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, SPRING);
  const py = useSpring(my, SPRING);
  const v = useVelocity(px);
  const tilt = useTransform(v, [-1200, 1200], [-8, 8]);
  const rotate = useSpring(tilt, { stiffness: 260, damping: 30 });

  const onMove = (e: MouseEvent<HTMLDivElement>): void => {
    const r = listRef.current?.getBoundingClientRect();
    if (!r) return;
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };

  return (
    <section aria-labelledby={id} className="py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <SectionHeading id={id} title={title} description={description} />
      </div>
      <div
        ref={listRef}
        onMouseMove={reduced ? undefined : onMove}
        onMouseLeave={() => setActive(null)}
        className="relative mt-16 border-t border-border"
      >
        {rows.map((row, i) => (
          <div key={row.title} onMouseEnter={() => setActive(i)} className="group border-b border-border">
            <div className="mx-auto flex max-w-[1440px] items-center gap-5 px-5 py-8 sm:gap-8 sm:px-8 sm:py-12 lg:px-10">
              <span className="w-8 shrink-0 font-mono text-xs text-accent">0{i + 1}</span>
              <div className="flex flex-1 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
                <h3 className="font-display text-2xl text-foreground transition-transform duration-500 ease-out sm:text-4xl lg:group-hover:translate-x-3">
                  {row.title}
                </h3>
                <p className="max-w-md text-sm leading-relaxed text-muted-foreground lg:max-w-xs">{row.body}</p>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element -- small decorative thumbnail */}
              <img
                src={photoSrc(row.photo, 320)}
                alt=""
                className="h-20 w-16 shrink-0 rounded-xl object-cover lg:hidden"
              />
              <ArrowUpRight
                className="hidden size-6 shrink-0 -translate-x-2 text-foreground opacity-0 transition-all duration-500 ease-out group-hover:translate-x-0 group-hover:opacity-100 lg:block"
                strokeWidth={1.5}
                aria-hidden
              />
            </div>
          </div>
        ))}
        {!reduced && (
          <motion.div
            style={{ x: px, y: py, rotate }}
            aria-hidden
            className="pointer-events-none absolute top-0 left-0 z-10 hidden lg:block"
          >
            <motion.div
              initial={false}
              animate={{ opacity: active !== null ? 1 : 0, scale: active !== null ? 1 : 0.85 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="relative -mt-44 ml-10 w-[230px] overflow-hidden rounded-2xl shadow-[var(--shadow-panel)]"
            >
              {rows.map((row, i) => (
                <motion.div
                  key={row.title}
                  initial={false}
                  animate={{ opacity: active === i ? 1 : 0 }}
                  transition={{ duration: 0.25 }}
                  className={i > 0 ? "absolute inset-0" : undefined}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- pointer-following preview */}
                  <img src={photoSrc(row.photo, 640)} alt="" className="aspect-[3/4] w-full object-cover" />
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
