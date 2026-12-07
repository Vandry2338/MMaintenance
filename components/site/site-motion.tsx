"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const MOTION_OK = "(prefers-reduced-motion: no-preference)";
const EASE_OUT = "expo.out"; // closest GSAP curve to --ease-out cubic-bezier(0.22, 1, 0.36, 1)

/**
 * The one scroll and motion controller for the public website (DESIGN.md section 5).
 * Pages mark elements with data attributes; everything is visible without this script,
 * and nothing runs when the device asks for reduced motion.
 */
export function SiteMotion() {
  const pathname = usePathname();

  // One Lenis instance for the whole site, driven by the GSAP ticker with a named function.
  useEffect(() => {
    if (!window.matchMedia(MOTION_OK).matches) return;
    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);
    function raf(time: number) {
      lenis.raf(time * 1000);
    }
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const cleanups = [
          setupHero(),
          setupStory(),
          setupStatement(),
          setupBento(),
          setupReveals(),
        ];
        return () => cleanups.forEach((fn) => fn?.());
      });
      mm.add(`${MOTION_OK} and (min-width: 768px)`, () => setupStack());
      mm.add(`${MOTION_OK} and (hover: hover) and (pointer: fine)`, () => setupPointer());
      requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => mm.revert();
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return null;
}

type Cleanup = (() => void) | undefined;

function setupHero(): Cleanup {
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  if (!hero) return;
  const lines = hero.querySelectorAll("[data-mask-line] > span");
  gsap.from(lines, { yPercent: 100, duration: 0.9, ease: EASE_OUT, stagger: 0.08 });
  gsap
    .timeline({
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
    })
    .to("[data-hero-media]", { scale: 0.92, borderRadius: 24, ease: "none" }, 0)
    .to("[data-hero-shade]", { opacity: 0.3, ease: "none" }, 0)
    .to("[data-hero-copy]", { y: -60, opacity: 0, ease: "none" }, 0);
  return undefined;
}

function setupStory(): Cleanup {
  const story = document.querySelector<HTMLElement>("[data-story]");
  if (!story) return;
  const stage = story.querySelector<HTMLElement>("[data-story-stage]");
  const steps = gsap.utils.toArray<HTMLElement>("[data-story-step]", story);
  const rail = story.querySelector<HTMLElement>("[data-story-rail]");
  if (!stage || steps.length === 0) return;

  story.classList.add("story--cinematic");
  gsap.set(steps.slice(1), { autoAlpha: 0 });
  gsap.set(gsap.utils.toArray("[data-story-img]", story), { scale: 1.08 });
  if (rail) gsap.set(rail, { scaleY: 1 / steps.length, transformOrigin: "top" });

  const tl = gsap.timeline({
    scrollTrigger: { trigger: stage, start: "top top", end: "+=300%", pin: true, scrub: 0.6 },
  });
  steps.forEach((step, i) => {
    const img = step.querySelector("[data-story-img]");
    if (img) tl.to(img, { scale: 1, duration: 1, ease: "none" }, i);
    const prev = steps[i - 1];
    if (prev) {
      tl.to(prev, { autoAlpha: 0, duration: 0.25 }, i - 0.15).to(
        step,
        { autoAlpha: 1, duration: 0.25 },
        i - 0.15,
      );
      if (rail)
        tl.to(rail, { scaleY: (i + 1) / steps.length, duration: 0.25, ease: "none" }, i - 0.15);
    }
  });
  return () => story.classList.remove("story--cinematic");
}

function setupStatement(): Cleanup {
  document.querySelectorAll<HTMLElement>("[data-statement]").forEach((el) => {
    gsap.fromTo(
      el.querySelectorAll("[data-word]"),
      // DESIGN.md says 20%; 50% keeps large text at 3:1 contrast while dimmed (WCAG AA).
      { opacity: 0.5 },
      {
        opacity: 1,
        stagger: 0.15,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
      },
    );
  });
  return undefined;
}

function setupBento(): Cleanup {
  const grid = document.querySelector<HTMLElement>("[data-bento]");
  if (!grid) return;
  const cards = gsap.utils.toArray<HTMLElement>("[data-bento-card]", grid);
  gsap.from(cards, {
    y: 32,
    opacity: 0,
    duration: 0.6,
    ease: EASE_OUT,
    stagger: 0.06,
    scrollTrigger: { trigger: grid, start: "top 85%", once: true },
  });
  // Each card's small detail loops only while the card is on screen.
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.target.classList.toggle("is-live", e.isIntersecting)),
    { threshold: 0.3 },
  );
  cards.forEach((c) => io.observe(c));
  return () => io.disconnect();
}

function setupStack(): Cleanup {
  document.querySelectorAll<HTMLElement>("[data-stack]").forEach((stack) => {
    const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]", stack);
    const box = stack.getBoundingClientRect();
    const centre = box.left + box.width / 2;
    gsap.from(cards, {
      x: (_i: number, el: HTMLElement) => {
        const r = el.getBoundingClientRect();
        return centre - (r.left + r.width / 2);
      },
      y: (i: number) => i * 10,
      rotation: (i: number) => (i - (cards.length - 1) / 2) * -5,
      ease: "none",
      scrollTrigger: { trigger: stack, start: "top 85%", end: "center 55%", scrub: 0.5 },
    });
  });
  return undefined;
}

function setupReveals(): Cleanup {
  gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
    gsap.from(el, {
      y: 24,
      opacity: 0,
      duration: 0.6,
      ease: EASE_OUT,
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  });
  return undefined;
}

/** Magnetic primary buttons (6px at most) and the glass highlight following the pointer. */
function setupPointer(): Cleanup {
  const offs: Array<() => void> = [];
  document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
    const toX = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3.out" });
    const toY = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      toX(gsap.utils.clamp(-6, 6, (e.clientX - (r.left + r.width / 2)) * 0.2));
      toY(gsap.utils.clamp(-6, 6, (e.clientY - (r.top + r.height / 2)) * 0.2));
    };
    const leave = () => {
      toX(0);
      toY(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    offs.push(() => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    });
  });
  document.querySelectorAll<HTMLElement>(".glass-light, .glass-dark").forEach((el) => {
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = gsap.utils.clamp(-12, 12, ((e.clientX - r.left) / r.width - 0.5) * 24);
      el.style.setProperty("--spec-x", `${x.toFixed(1)}px`);
    };
    el.addEventListener("pointermove", move);
    offs.push(() => {
      el.removeEventListener("pointermove", move);
      el.style.removeProperty("--spec-x");
    });
  });
  return () => offs.forEach((off) => off());
}
