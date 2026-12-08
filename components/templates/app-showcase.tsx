"use client";

import { SectionHeading } from "@/components/iw/section-heading";
import { useIsDesktop, useReducedMotion } from "@/lib/iw/motion";
import { photoSrc, type PhotoId } from "@/lib/iw/photos";
import { BadgeCheck, Camera, Check, MapPin, ShieldCheck } from "lucide-react";
import { cubicBezier, motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, type ReactNode } from "react";

/**
 * React Bits "AI App" template, App Showcase section: a phone pinned in the middle while the
 * page scrolls through four screens, step text on the left, a detail card on the right.
 * Used on /contractors to walk through the real contractor app.
 */

export type ShowcaseStep = { title: string; body: string; aside: string; chip: string };
export type ShowcaseScreens = {
  job: string;
  trade: string;
  when: string;
  estate: string;
  addressHidden: string;
  technician: string;
  earnings: { job: string; price: string; state: string }[];
};

const SHEET_EASE = cubicBezier(0.32, 0.72, 0, 1);
const FADE = 0.06;
const BEFORE: PhotoId[] = ["services/plumbing-geysers", "step-3-work"];
const AFTER: PhotoId[] = ["film-5-done", "services/water"];

function presenceWindow(index: number, count: number): { input: number[]; output: number[] } {
  const seg = 1 / count;
  const enter = index * seg;
  const exit = (index + 1) * seg;
  if (index === 0) return { input: [exit - FADE, exit - 0.02], output: [1, 0] };
  if (index === count - 1) return { input: [enter - 0.02, enter + FADE], output: [0, 1] };
  return { input: [enter - 0.02, enter + FADE, exit - FADE, exit - 0.02], output: [0, 1, 1, 0] };
}

function driftWindow(index: number, count: number, d: number): { input: number[]; output: number[] } {
  const seg = 1 / count;
  const enter = index * seg;
  const exit = (index + 1) * seg;
  if (index === 0) return { input: [0, exit], output: [0, -d] };
  if (index === count - 1) return { input: [enter - 0.02, 1], output: [d, 0] };
  return { input: [enter - 0.02, exit], output: [d, -d] };
}

function Chrome({ label }: { label: string }): ReactNode {
  return (
    <div className="flex items-center justify-between pt-11 pb-3">
      <span className="text-[13px] font-semibold tracking-tight text-foreground">{label}</span>
      <span className="size-6 rounded-full bg-foreground/10" aria-hidden />
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }): ReactNode {
  return (
    <div className="flex justify-between gap-3 border-b border-border py-2 text-[11px] last:border-0">
      <span className="text-muted-foreground">{k}</span>
      <span className="text-right font-medium text-foreground">{v}</span>
    </div>
  );
}

function OfferScreen({ s }: { s: ShowcaseScreens }): ReactNode {
  return (
    <div className="flex h-full flex-col px-4 pb-4">
      <Chrome label="My jobs" />
      <span className="w-fit rounded-full bg-accent/15 px-2.5 py-1 font-mono text-[9px] tracking-[0.12em] text-accent uppercase">
        Offered to you
      </span>
      <p className="mt-3 text-lg leading-tight font-semibold tracking-tight text-foreground">{s.job}</p>
      <div className="mt-4 rounded-2xl border border-border bg-background px-3 py-1">
        <Row k="Trade" v={s.trade} />
        <Row k="Preferred time" v={s.when} />
        <Row k="Estate" v={s.estate} />
        <Row k="Address" v={s.addressHidden} />
      </div>
      <div className="flex-1" />
      <div className="ember-cta flex h-11 items-center justify-center rounded-full text-xs font-semibold">Accept job</div>
      <div className="mt-2 flex h-10 items-center justify-center rounded-full text-xs font-medium text-muted-foreground">
        Decline
      </div>
    </div>
  );
}

function CheckInScreen({ s }: { s: ShowcaseScreens }): ReactNode {
  return (
    <div className="flex h-full flex-col px-4 pb-4">
      <Chrome label="Upcoming" />
      <p className="text-lg leading-tight font-semibold tracking-tight text-foreground">{s.job}</p>
      <p className="mt-1 text-[11px] text-muted-foreground">{s.when}</p>
      <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-border bg-background p-3">
        <MapPin className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
        <div className="text-[11px] leading-snug">
          <p className="font-medium text-foreground">{s.estate}</p>
          <p className="text-muted-foreground">Address and access notes, now that you&rsquo;ve accepted</p>
        </div>
      </div>
      <div className="mt-2 flex items-start gap-2.5 rounded-2xl border border-border bg-background p-3">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-good" aria-hidden />
        <div className="text-[11px] leading-snug">
          <p className="font-medium text-foreground">{s.technician}</p>
          <p className="text-muted-foreground">Registered at the estate gate</p>
        </div>
      </div>
      <div className="flex-1" />
      <div className="ember-cta flex h-12 items-center justify-center rounded-full text-xs font-semibold">
        I&rsquo;m on site: check in
      </div>
    </div>
  );
}

function PhotosScreen({ s }: { s: ShowcaseScreens }): ReactNode {
  const grid = (ids: PhotoId[], label: string) => (
    <div className="mt-3">
      <p className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase">{label}</p>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
        {ids.map((id) => (
          // eslint-disable-next-line @next/next/no-img-element -- decorative thumbnails inside a mock phone
          <img key={id} src={photoSrc(id, 320)} alt="" className="aspect-square w-full rounded-lg object-cover" />
        ))}
      </div>
    </div>
  );
  return (
    <div className="flex h-full flex-col px-4 pb-4">
      <Chrome label="In progress" />
      <p className="text-[15px] leading-tight font-semibold tracking-tight text-foreground">{s.job}</p>
      {grid(BEFORE, "Before photos")}
      {grid(AFTER, "After photos")}
      <div className="flex-1" />
      <div className="mt-3 flex h-11 items-center justify-center gap-1.5 rounded-full bg-foreground text-xs font-semibold text-background">
        <Check className="size-3.5" aria-hidden /> Mark complete
      </div>
    </div>
  );
}

function EarningsScreen({ s }: { s: ShowcaseScreens }): ReactNode {
  return (
    <div className="flex h-full flex-col px-4 pb-4">
      <Chrome label="Earnings" />
      <p className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase">Owed to you · Paid so far</p>
      <ul className="mt-3 flex flex-col gap-1.5">
        {s.earnings.map((e) => (
          <li key={e.job} className="rounded-xl border border-border bg-background px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[11px] font-medium text-foreground">{e.job}</span>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                  e.state === "Owed" ? "bg-accent/15 text-accent" : "bg-good/15 text-good"
                }`}
              >
                {e.state}
              </span>
            </div>
            <p className="mt-0.5 text-[10px] text-muted-foreground">Job price {e.price} · less commission</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PhoneFrame({ children }: { children: ReactNode }): ReactNode {
  return (
    <div aria-hidden className="w-[272px] rounded-[44px] border border-border bg-background p-2 shadow-[var(--shadow-panel)] sm:w-[300px] [@media(max-height:760px)]:w-[248px]">
      <div className="relative aspect-[9/19] w-full overflow-hidden rounded-[36px] bg-muted">
        {children}
        <div className="absolute top-2.5 left-1/2 h-[22px] w-[76px] -translate-x-1/2 rounded-full bg-night" aria-hidden />
      </div>
    </div>
  );
}

function ScreenLayer({ p, i, n, children }: { p: MotionValue<number>; i: number; n: number; children: ReactNode }): ReactNode {
  const seg = 1 / n;
  const enter = i * seg;
  const cover = (i + 1) * seg;
  const first = i === 0;
  const last = i === n - 1;
  const y = useTransform(p, first ? [0, 1] : [enter - FADE, enter + FADE], first ? ["0%", "0%"] : ["103%", "0%"], {
    ease: SHEET_EASE,
  });
  const scale = useTransform(p, last ? [0, 1] : [cover - FADE, cover + FADE], last ? [1, 1] : [1, 0.93]);
  const dim = useTransform(p, last ? [0, 1] : [cover - FADE, cover + FADE], last ? [0, 0] : [0, 0.42]);
  const radius = useTransform(
    p,
    first ? [cover - FADE, cover + FADE] : last ? [enter - FADE, enter + FADE] : [enter - FADE, enter + FADE, cover - FADE, cover + FADE],
    first ? [0, 24] : last ? [32, 0] : [32, 0, 0, 24],
  );
  return (
    <motion.div style={{ y, scale, borderRadius: radius }} className="absolute inset-0 overflow-hidden bg-muted">
      {children}
      <motion.div style={{ opacity: dim }} aria-hidden className="pointer-events-none absolute inset-0 bg-night" />
    </motion.div>
  );
}

function StepText({ p, i, n, step }: { p: MotionValue<number>; i: number; n: number; step: ShowcaseStep }): ReactNode {
  const pres = presenceWindow(i, n);
  const drift = driftWindow(i, n, 36);
  const opacity = useTransform(p, pres.input, pres.output);
  const y = useTransform(p, drift.input, drift.output);
  return (
    <motion.div style={{ opacity, y }} className="absolute inset-0 flex flex-col justify-center">
      <div className="flex items-center gap-4">
        <span className="font-mono text-xs font-medium text-accent">0{i + 1}</span>
        <motion.span style={{ scaleX: opacity, originX: 0 }} className="block h-px w-12 bg-accent" />
      </div>
      <h3 className="mt-5 font-display text-3xl text-foreground xl:text-4xl">{step.title}</h3>
      <p className="mt-4 max-w-sm text-base leading-relaxed text-muted-foreground">{step.body}</p>
    </motion.div>
  );
}

function StepAside({ p, i, n, step }: { p: MotionValue<number>; i: number; n: number; step: ShowcaseStep }): ReactNode {
  const pres = presenceWindow(i, n);
  const drift = driftWindow(i, n, 70);
  const opacity = useTransform(p, pres.input, pres.output);
  const y = useTransform(p, drift.input, drift.output);
  const Icon = [BadgeCheck, ShieldCheck, Camera, Check][i] ?? Check;
  return (
    <motion.div style={{ opacity, y }} aria-hidden className="absolute inset-0 flex flex-col items-start justify-center gap-4">
      <div className="flex items-start gap-2.5 rounded-2xl border border-border bg-background p-4 shadow-[var(--shadow-card)]">
        <Icon className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
        <p className="max-w-[15rem] text-sm font-medium text-foreground">{step.aside}</p>
      </div>
      <span className="rounded-full border border-border bg-background px-3.5 py-1.5 text-xs text-muted-foreground">
        {step.chip}
      </span>
    </motion.div>
  );
}

function Tick({ p, i, n }: { p: MotionValue<number>; i: number; n: number }): ReactNode {
  const fill = useTransform(p, [i / n, (i + 1) / n], [0, 1]);
  return (
    <span className="h-[3px] w-9 overflow-hidden rounded-full bg-border">
      <motion.span style={{ scaleX: fill, originX: 0 }} className="block h-full w-full bg-accent" />
    </span>
  );
}

export function AppShowcase({
  id,
  title,
  intro,
  steps,
  screens,
}: {
  id: string;
  title: string;
  intro: string;
  steps: readonly ShowcaseStep[];
  screens: ShowcaseScreens;
}): ReactNode {
  const reduced = useReducedMotion();
  const desktop = useIsDesktop();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const n = steps.length;
  const SCREENS = [
    <OfferScreen key="offer" s={screens} />,
    <CheckInScreen key="checkin" s={screens} />,
    <PhotosScreen key="photos" s={screens} />,
    <EarningsScreen key="earnings" s={screens} />,
  ];
  const pinned = desktop && !reduced;

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <SectionHeading id={`${id}-title`} title={title} description={intro} />
      </div>

      {pinned ? (
        <div ref={ref} className="relative h-[420svh]">
          <div className="sticky top-0 flex h-svh items-center overflow-hidden">
            <div className="mx-auto grid w-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-x-16 px-10">
              <div className="relative h-[340px]">
                {steps.map((s, i) => (
                  <StepText key={s.title} p={scrollYProgress} i={i} n={n} step={s} />
                ))}
              </div>
              <div className="relative z-10 flex flex-col items-center gap-7">
                <PhoneFrame>
                  <div className="absolute inset-0">
                    {SCREENS.map((screen, i) => (
                      <ScreenLayer key={i} p={scrollYProgress} i={i} n={n}>
                        {screen}
                      </ScreenLayer>
                    ))}
                  </div>
                </PhoneFrame>
                <div className="flex items-center gap-2" aria-hidden>
                  {steps.map((s, i) => (
                    <Tick key={s.title} p={scrollYProgress} i={i} n={n} />
                  ))}
                </div>
              </div>
              <div className="relative h-[340px]">
                {steps.map((s, i) => (
                  <StepAside key={s.title} p={scrollYProgress} i={i} n={n} step={s} />
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <ol className="mx-auto mt-14 flex max-w-[1440px] flex-col gap-16 px-5 sm:px-8">
          {steps.map((s, i) => (
            <li key={s.title} className="grid items-center gap-8 sm:grid-cols-[auto_1fr] sm:gap-12">
              <div className="flex justify-center">
                <PhoneFrame>
                  <div className="absolute inset-0">{SCREENS[i]}</div>
                </PhoneFrame>
              </div>
              <div>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-xs font-medium text-accent">0{i + 1}</span>
                  <span className="block h-px w-12 bg-accent" />
                </div>
                <h3 className="mt-5 font-display text-3xl text-foreground sm:text-4xl">{s.title}</h3>
                <p className="mt-4 max-w-sm text-base leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
