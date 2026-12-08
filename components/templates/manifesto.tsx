"use client";

import { Rail } from "@/components/templates/rail";
import { useReducedMotion } from "@/lib/iw/motion";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, type ReactNode } from "react";

/** React Bits "Cloudlight" template: one statement that lights up word by word as you scroll. */
function Word({ word, i, n, p }: { word: string; i: number; n: number; p: MotionValue<number> }): ReactNode {
  const opacity = useTransform(p, [i / n, (i + 1) / n], [0.14, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {word}&nbsp;
    </motion.span>
  );
}

export function Manifesto({ id, label, text }: { id: string; label: string; text: string }): ReactNode {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  return (
    <Rail aria-labelledby={id} divider>
      <div className="px-6 py-24 sm:px-10 md:py-32">
        <h2 id={id} className="sr-only">
          {label}
        </h2>
        <p
          ref={ref}
          className="mx-auto max-w-[900px] text-center font-display text-[1.625rem] leading-[1.25] text-balance sm:text-[2.125rem] md:text-[2.625rem]"
        >
          {reduced ? (
            text
          ) : (
            <>
              <span className="sr-only">{text}</span>
              <span aria-hidden>
                {words.map((w, i) => (
                  <Word key={`${w}-${i}`} word={w} i={i} n={words.length} p={scrollYProgress} />
                ))}
              </span>
            </>
          )}
        </p>
      </div>
    </Rail>
  );
}
