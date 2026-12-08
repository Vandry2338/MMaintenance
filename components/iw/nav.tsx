"use client";

import { Logo } from "@/components/iw/logo";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { quickEase, softEase, useReducedMotion } from "@/lib/iw/motion";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  type Transition,
} from "motion/react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

const LINKS = [
  { label: "Services", href: "/services", id: "services" },
  { label: "How it works", href: "/how-it-works", id: "how-it-works" },
  { label: "Membership", href: "/membership", id: "membership" },
  { label: "Families", href: "/families", id: "families" },
  { label: "Contractors", href: "/contractors", id: "contractors" },
] as const;

const SIGN_IN_URL = "/my-home";
const SIGN_IN_LABEL = "My home";
const START_HREF = "/services";
const START_LABEL = "Book a service";

const EASE_OUT: Transition = { duration: 0.45, ease: softEase };
const EASE_IN: Transition = { duration: 0.22, ease: quickEase };
const SPRING: Transition = { type: "spring", stiffness: 420, damping: 36 };

const CONDENSE_AT = 48;

const INTRO_EASE = [0.22, 1, 0.36, 1] as const;
const introGroup = (delay: number) => ({
  hidden: { opacity: 0, y: -18 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 1.1,
      ease: INTRO_EASE,
      delay,

      delayChildren: delay + 0.25,
      staggerChildren: 0.055,
    },
  },
});
const introItem = {
  hidden: { opacity: 0, y: -6 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: INTRO_EASE } },
};

function Burger({ open }: { open: boolean }): ReactNode {
  const reducedMotion = useReducedMotion();
  const t: Transition = reducedMotion ? { duration: 0 } : EASE_OUT;
  const bar = "absolute left-0 h-[1.5px] w-full rounded-full bg-current";
  return (
    <span aria-hidden="true" className="relative block h-[9px] w-[15px]">
      <motion.span
        className={bar}
        initial={false}
        animate={
          open
            ? { top: "50%", y: "-50%", rotate: 45 }
            : { top: 0, y: 0, rotate: 0 }
        }
        transition={t}
      />
      <motion.span
        className={bar}
        initial={false}
        animate={
          open
            ? { top: "50%", y: "-50%", rotate: -45 }
            : { top: "100%", y: "-100%", rotate: 0 }
        }
        transition={t}
      />
    </span>
  );
}

function LinkRow({ active }: { active: string | null }): ReactNode {
  const [hover, setHover] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();
  const shown = hover ?? active;

  return (
    <nav aria-label="Main" className="hidden md:block">
    <ul
      className="relative flex items-center"
      onMouseLeave={() => setHover(null)}
    >
      {LINKS.map((link) => {
        const isActive = active === link.id;
        return (
          <motion.li key={link.id} variants={introItem} className="relative">
            {shown === link.id && (
              <motion.span
                layoutId="nav-thumb"
                aria-hidden="true"
                className="absolute inset-0 rounded-lg bg-white/10 dark:bg-black/8"
                transition={reducedMotion ? { duration: 0 } : SPRING}
              />
            )}
            <Link
              href={link.href}
              onMouseEnter={() => setHover(link.id)}
              onFocus={() => setHover(link.id)}
              onBlur={() => setHover(null)}
              aria-current={isActive ? "page" : undefined}
              className={`relative z-[1] inline-flex h-8 items-center rounded-lg px-3 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                isActive || hover === link.id
                  ? "text-background"
                  : "text-background/65"
              }`}
            >
              {link.label}

              <span
                aria-hidden="true"
                className={`absolute bottom-[3px] left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-background transition-[opacity,transform] duration-300 ${
                  isActive ? "scale-100 opacity-100" : "scale-0 opacity-0"
                }`}
              />
            </Link>
          </motion.li>
        );
      })}
    </ul>
    </nav>
  );
}

function MobilePanel({
  open,
  id,
  onClose,
  active,
}: {
  open: boolean;
  id: string;
  onClose: () => void;
  active: string | null;
}): ReactNode {
  const reducedMotion = useReducedMotion();
  const firstRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: globalThis.KeyboardEvent): void => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const timer = window.setTimeout(
      () => firstRef.current?.focus(),
      reducedMotion ? 0 : 250
    );
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(timer);
    };
  }, [open, onClose, reducedMotion]);

  const panel = reducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.15 },
      }
    : {
        initial: { opacity: 0, scale: 0.92, y: -8 },
        animate: { opacity: 1, scale: 1, y: 0, transition: EASE_OUT },
        exit: { opacity: 0, scale: 0.96, y: -6, transition: EASE_IN },
      };
  const item = (i: number) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: {
            opacity: 1,
            y: 0,
            transition: { ...EASE_OUT, delay: 0.1 + i * 0.05 },
          },
          exit: { opacity: 0, transition: { duration: 0.12 } },
        };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            key="scrim"
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={onClose}
            className="fixed inset-0 z-30 bg-foreground/25 backdrop-blur-[2px] md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
          <motion.div
            key="panel"
            id={id}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"

            className="fixed top-[4.25rem] right-4 left-4 z-40 origin-top-left overflow-hidden rounded-2xl bg-foreground p-2 text-background shadow-[var(--shadow-panel)] md:hidden"
            {...panel}
          >
            <nav aria-label="Main">
              <ul className="flex flex-col">
                {LINKS.map((link, i) => (
                  <motion.li key={link.id} {...item(i)}>
                    <Link
                      ref={i === 0 ? firstRef : undefined}
                      href={link.href}
                      onClick={onClose}
                      aria-current={active === link.id ? "page" : undefined}
                      className="group flex items-center justify-between rounded-xl px-4 py-3.5 text-[1.375rem] font-medium tracking-[-0.01em] transition-colors hover:bg-background/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <span className="flex items-center gap-3">
                        {active === link.id && (
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-background"
                          />
                        )}
                        {link.label}
                      </span>
                      <ArrowUpRight
                        className="h-5 w-5 text-background/40 transition-[transform,color] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-background"
                        aria-hidden
                      />
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <motion.div
              className="mt-3 grid grid-cols-2 gap-2"
              {...item(LINKS.length)}
            >
              <Link
                href={SIGN_IN_URL}
                onClick={onClose}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-background/12 text-sm font-medium text-background transition-colors hover:bg-background/18 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {SIGN_IN_LABEL}
              </Link>
              <Link
                href={START_HREF}
                onClick={onClose}
                className="ember-cta inline-flex h-11 items-center justify-center rounded-xl text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {START_LABEL}
              </Link>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function Nav(): ReactNode {
  const reducedMotion = useReducedMotion();
  const [condensed, setCondensed] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    setCondensed(y > CONDENSE_AT);
  });

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  const pathname = usePathname();
  useEffect(() => {
    const hit = LINKS.find((l) => pathname === l.href || pathname.startsWith(`${l.href}/`));
    setActive(hit?.id ?? null);
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (): void => {
      if (mq.matches) setOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const onKey = (e: KeyboardEvent<HTMLElement>): void => {
    if (e.key === "Escape" && open) close();
  };

  return (
    <>
      <motion.header
        onKeyDown={onKey}
        className="fixed inset-x-0 top-0 z-50 flex items-start justify-between px-4 pt-4 sm:px-5 sm:pt-5"
        aria-label="Site"
      >
        <motion.div
          variants={introGroup(0.15)}
          initial={reducedMotion ? false : "hidden"}
          animate="show"
          className="flex h-11 items-center gap-1 rounded-xl bg-foreground p-1 text-background shadow-[var(--shadow-float)]"
        >
          <motion.div
            variants={introItem}
            className="flex items-center pr-1 pl-2"
          >
            <Logo className="h-9 text-background" compact={condensed} />
          </motion.div>

          <LinkRow active={active} />

          <motion.button
            variants={introItem}
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-background/80 transition-colors hover:bg-background/10 hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:hidden"
          >
            <Burger open={open} />
          </motion.button>
        </motion.div>

        <motion.div
          variants={introGroup(0.3)}
          initial={reducedMotion ? false : "hidden"}
          animate="show"
          className="flex h-11 items-center"
        >
          <AnimatePresence initial={false}>
            {!condensed && (
              <motion.div
                key="sign-in"
                className="hidden overflow-hidden sm:block"
                initial={reducedMotion ? false : { width: 0, opacity: 0 }}
                animate={{
                  width: "auto",
                  opacity: 1,
                  transition: reducedMotion ? { duration: 0 } : EASE_OUT,
                }}
                exit={{
                  width: 0,
                  opacity: 0,
                  transition: reducedMotion ? { duration: 0 } : EASE_IN,
                }}
              >
                <Link
                  href={SIGN_IN_URL}
                  className="mr-2 inline-flex h-11 items-center rounded-xl bg-foreground px-4 text-sm font-medium whitespace-nowrap text-background/85 shadow-[var(--shadow-float)] transition-colors hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {SIGN_IN_LABEL}
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
          <Link
            href={START_HREF}
            className="ember-cta group inline-flex h-11 items-center gap-1 rounded-xl pr-3 pl-4 text-sm font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {START_LABEL}
            <ChevronRight
              className="h-4 w-4 opacity-80 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </motion.div>
      </motion.header>

      <MobilePanel open={open} id={panelId} onClose={close} active={active} />
    </>
  );
}
