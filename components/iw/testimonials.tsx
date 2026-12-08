"use client";

import { SectionHeading } from "@/components/iw/section-heading";
import { Reveal } from "@/components/iw/reveal";
import { softEase, useReducedMotion } from "@/lib/iw/motion";
import { photoSrc, type PhotoId } from "@/lib/iw/photos";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

/** The template's testimonial carousel, used for the platform's doors. No invented quotes. */
interface Story {
  quote: string;
  name: string;
  role: string;
  company: string;
  href: string;
  photo: PhotoId;
  caption: string;
}

const STORIES: Story[] = [
  {
    quote:
      "Book a fixed-price job, follow it on your private link, sign off from your phone, and keep every job on your home\u2019s record.",
    name: "For residents",
    role: "Find my home record",
    company: "Residents",
    href: "/my-home",
    photo: "film-5-done",
    caption: "Signed off from the kitchen. Saved to the home record.",
  },
  {
    quote:
      "Checked against a written list: pool barrier, sockets, cupboards, stairs and gate beams. You get the findings and a fixed price for each fix.",
    name: "For families",
    role: "Families and kids",
    company: "Families",
    href: "/families",
    photo: "services/child-safe",
    caption: "Cupboard locks, fitted properly.",
  },
  {
    quote:
      "Booked, paid-for estate work. Cleared at the gate once, jobs on your phone, and a clear list of what you\u2019re owed when the resident signs off.",
    name: "For contractors",
    role: "Join as a contractor",
    company: "Contractors",
    href: "/contractors",
    photo: "step-3-work",
    caption: "Before and after photos, straight from the job.",
  },
  {
    quote:
      "Fewer strangers at the gate. Every contractor checked for insurance, trade registration and gate registration, with a record of every visit.",
    name: "For estates and HOAs",
    role: "Talk to us about your estate",
    company: "Estates and HOAs",
    href: "/estates",
    photo: "home-exterior",
    caption: "Checked technician by technician.",
  },
];

const AUTO_MS = 7000;

export function Testimonials(): ReactNode {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();
  const baseId = useId();
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (paused || reducedMotion) return;
    const t = window.setTimeout(
      () => setIndex((i) => (i + 1) % STORIES.length),
      AUTO_MS
    );
    return () => window.clearTimeout(t);
  }, [index, paused, reducedMotion]);

  const select = useCallback((i: number): void => {
    setIndex(i);
    setPaused(true);
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>): void => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (index + dir + STORIES.length) % STORIES.length;
    select(next);
    tabsRef.current
      ?.querySelectorAll<HTMLButtonElement>("[role=tab]")
      [next]?.focus();
  };

  const story = STORIES[index] ?? STORIES[0];
  if (!story) return null;

  const fade = reducedMotion
    ? { initial: false as const, animate: { opacity: 1 }, exit: { opacity: 1 } }
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
      };
  const transition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.5, ease: softEase };

  return (
    <section
      id="doors"
      aria-labelledby="stories-heading"
      className="scroll-mt-20 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
        <SectionHeading
          id="stories-heading"
          title={
            <>
              One platform, <em className="ember-text">four doors.</em>
            </>
          }
          description="Residents, families, contractors and estates each get their own way in, and the same record of who did what, when."
        />

        <Reveal inView y={24} className="mt-12 lg:mt-14">
          <div
            onPointerEnter={() => setPaused(true)}
            className="grid gap-6 rounded-2xl border border-border bg-muted p-2 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-8"
          >
            <div className="flex min-w-0 flex-col justify-between px-4 pt-6 sm:px-6 sm:pt-8 lg:px-10 lg:pt-10 lg:pb-8">
              <div className="relative min-h-[14rem] sm:min-h-[12rem]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={index}
                    id={`${baseId}-panel-${index}`}
                    role="tabpanel"
                    aria-labelledby={`${baseId}-tab-${index}`}
                    {...fade}
                    transition={transition}
                  >
                    <p className="font-serif text-[clamp(1.75rem,2.8vw,2.625rem)] leading-[1.15] tracking-[-0.015em] text-pretty">
                      {story.quote}
                    </p>
                    <footer className="mt-8 flex flex-wrap items-center gap-4 text-[15px]">
                      <span className="font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">{story.name}</span>
                      <Link href={story.href} className="inline-flex h-10 items-center rounded-xl bg-foreground px-4 text-sm font-medium text-background hover:opacity-90">
                        {story.role}
                      </Link>
                    </footer>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div
                ref={tabsRef}
                role="tablist"
                aria-label="Who it is for"
                onKeyDown={onKeyDown}
                className="-mx-6 mt-12 flex [scrollbar-width:none] gap-x-7 overflow-x-auto px-6 pt-5 whitespace-nowrap sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
              >
                {STORIES.map((s, i) => {
                  const active = i === index;
                  return (
                    <button
                      key={s.name}
                      type="button"
                      role="tab"
                      id={`${baseId}-tab-${i}`}
                      aria-selected={active}
                      aria-controls={`${baseId}-panel-${i}`}
                      tabIndex={active ? 0 : -1}
                      onClick={() => select(i)}
                      className={`relative -mt-5 shrink-0 rounded-sm pt-5 text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                        active
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="story-tab"
                          aria-hidden="true"
                          className="absolute inset-x-0 -top-px h-px bg-foreground"
                          transition={
                            reducedMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 400, damping: 40 }
                          }
                        />
                      )}
                      {s.company}
                    </button>
                  );
                })}
              </div>
            </div>

            <figure className="relative aspect-[4/5] overflow-hidden rounded-[8px] bg-background sm:aspect-[5/4] lg:aspect-auto lg:min-h-[420px]">
              <AnimatePresence initial={false}>
                <motion.div
                  key={story.photo}
                  initial={reducedMotion ? false : { opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { duration: 0.7, ease: softEase }
                  }
                  className="absolute inset-0"
                >
                  <Image
                    src={photoSrc(story.photo, 1200, 1400)}
                    alt={story.caption}
                    fill
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    className="object-cover"
                  />
                </motion.div>
              </AnimatePresence>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-night/60 to-transparent"
              />
              <AnimatePresence mode="wait" initial={false}>
                <motion.figcaption
                  key={index}
                  {...fade}
                  transition={transition}
                  className="absolute inset-x-0 bottom-0 p-5 text-[15px] text-night-ink sm:p-6"
                >
                  {story.caption}
                </motion.figcaption>
              </AnimatePresence>
            </figure>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
