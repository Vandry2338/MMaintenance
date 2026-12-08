import { ArrowRight, Check, MessageCircle } from "lucide-react";
import Link from "next/link";
import { leadHandles, offerByHandle, offersIn, priceLabel, type Offer } from "@/content/catalogue";
import { familiesPage, homeSections as h, workshopCalendar } from "@/content/pages";
import { MediaImage } from "../media";
import { OfferCard } from "../offer-card";
import { PlanCards } from "../plan-cards";
import { whatsappHref } from "../whatsapp";

const pick = (handles: readonly string[]) =>
  handles.map((x) => offerByHandle(x)).filter((o): o is Offer => Boolean(o));

function Heading({
  label,
  title,
  id,
  dark = false,
}: {
  label: string;
  title: string;
  id: string;
  dark?: boolean;
}) {
  return (
    <>
      <p className={`t-label ${dark ? "opacity-70" : "text-ink-muted"}`}>{label}</p>
      <h2 id={id} className="t-h2 mt-3 max-w-3xl">
        {title}
      </h2>
    </>
  );
}

function TextLink({ href, label, dark = false }: { href: string; label: string; dark?: boolean }) {
  return (
    <Link
      href={href}
      prefetch={false}
      className={`group mt-6 inline-flex items-center gap-2 font-medium underline-offset-4 hover:underline ${dark ? "text-night-ink" : "text-accent"}`}
    >
      {label}
      <ArrowRight
        aria-hidden
        className="size-4 transition-transform group-hover:translate-x-0.5"
        strokeWidth={1.75}
      />
    </Link>
  );
}

/** The six to sell first, as a bento of photographs. */
export function StartHere() {
  const items = pick(leadHandles);
  return (
    <section aria-labelledby="start-title" className="bg-bg px-6 py-[72px] md:py-[120px]">
      <div className="mx-auto max-w-6xl">
        <Heading label={h.start.label} title={h.start.title} id="start-title" />
        <p data-reveal className="measure mt-4 text-ink-muted">
          {h.start.intro}
        </p>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:auto-rows-[260px] lg:grid-cols-3">
          {items.map((o, i) => (
            <li key={o.handle} className={i === 0 ? "sm:col-span-2 lg:row-span-2" : ""}>
              <Link
                href={`/services/${o.handle}`}
                prefetch={false}
                className="group relative flex h-full min-h-[260px] flex-col justify-end overflow-hidden rounded-lg bg-night p-5 text-night-ink"
              >
                <MediaImage
                  file={o.photo ?? o.image}
                  fallback={o.image}
                  alt=""
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <span
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-night via-night/40 to-transparent"
                />
                <span className="relative">
                  <span className="t-label opacity-75">
                    {o.trade === "Membership" ? "Membership" : o.trade}
                  </span>
                  <span
                    className={`mt-1 block font-display tracking-[-0.02em] ${i === 0 ? "text-3xl md:text-4xl" : "text-2xl"}`}
                  >
                    {o.title}
                  </span>
                  <span className="t-num mt-2 block text-lg opacity-90">{priceLabel(o.price)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The 20 fixed-price repairs as a price list, grouped by trade. */
export function RepairsMenu() {
  const repairs = offersIn("repairs").filter((o) => o.price.kind !== "quote");
  const trades = Array.from(new Set(repairs.map((o) => o.trade)));
  return (
    <section
      aria-labelledby="repairs-title"
      className="grain bg-night px-6 py-[72px] text-night-ink md:py-[120px]"
    >
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Heading label={h.repairs.label} title={h.repairs.title} id="repairs-title" dark />
          <p className="measure mt-4 opacity-85">{h.repairs.intro}</p>
          <div className="relative mt-8 hidden aspect-[4/3] overflow-hidden rounded-lg lg:block">
            <MediaImage
              file="step-3-work.png"
              alt="A technician at work in a Midstream home"
              sizes="40vw"
            />
          </div>
          <TextLink href={h.repairs.link.href} label={h.repairs.link.label} dark />
        </div>
        <div className="flex flex-col gap-8">
          {trades.map((trade) => (
            <div key={trade}>
              <h3 className="t-label opacity-70">{trade}</h3>
              <ul className="mt-2">
                {repairs
                  .filter((o) => o.trade === trade)
                  .map((o) => (
                    <li key={o.handle} className="border-b border-night-ink/12">
                      <Link
                        href={`/services/${o.handle}`}
                        prefetch={false}
                        className="flex items-baseline justify-between gap-4 py-3.5 hover:opacity-80"
                      >
                        <span className="text-[17px]">{o.title}</span>
                        <span className="t-num shrink-0 text-[17px]">{priceLabel(o.price)}</span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function MembershipBand() {
  return (
    <section
      aria-labelledby="membership-title"
      className="bg-surface-warm px-6 py-[72px] md:py-[120px]"
    >
      <div className="mx-auto max-w-6xl">
        <Heading label={h.membership.label} title={h.membership.title} id="membership-title" />
        <p data-reveal className="measure mt-4 text-ink-muted">
          {h.membership.body}
        </p>
        <div className="mt-10">
          <PlanCards />
        </div>
        <TextLink href={h.membership.link.href} label={h.membership.link.label} />
      </div>
    </section>
  );
}

export function FamiliesBand() {
  const items = pick([
    "child-safe-home-check",
    "child-safe-fit-out",
    "study-corner",
    "junior-fixers",
  ]);
  return (
    <section aria-labelledby="families-title" className="bg-bg px-6 py-[72px] md:py-[120px]">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2 lg:items-center">
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-night">
          <MediaImage
            file="services/child-safe.png"
            alt="A cupboard lock being fitted in a family kitchen"
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
        </div>
        <div>
          <Heading label={h.families.label} title={h.families.title} id="families-title" />
          <p data-reveal className="measure mt-4 text-ink-muted">
            {h.families.body}
          </p>
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2 text-[15px]">
            {familiesPage.checklist.map((c) => (
              <li key={c} className="flex gap-2">
                <Check aria-hidden className="mt-1 size-4 shrink-0 text-accent" strokeWidth={2} />
                {c}
              </li>
            ))}
          </ul>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {items.map((o) => (
              <li key={o.handle}>
                <OfferCard offer={o} size="sm" />
              </li>
            ))}
          </ul>
          <TextLink href={h.families.link.href} label={h.families.link.label} />
        </div>
      </div>
    </section>
  );
}

export function Seasons() {
  const items = pick([
    "storm-ready-pack",
    "winter-ready-pack",
    "holiday-home-watch",
    "move-in-pack",
    "pre-sale-pack",
    "power-health-check",
  ]);
  return (
    <section aria-labelledby="seasons-title" className="bg-surface-warm py-[72px] md:py-[120px]">
      <div className="mx-auto max-w-6xl px-6">
        <Heading label={h.seasons.label} title={h.seasons.title} id="seasons-title" />
        <p data-reveal className="measure mt-4 text-ink-muted">
          {h.seasons.intro}
        </p>
      </div>
      <ul className="mx-auto mt-10 flex max-w-6xl snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 [scrollbar-width:thin]">
        {items.map((o) => (
          <li key={o.handle} className="w-[78%] shrink-0 snap-start sm:w-[45%] lg:w-[31%]">
            <OfferCard offer={o} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function LearnBand() {
  return (
    <section aria-labelledby="learn-title" className="bg-bg px-6 py-[72px] md:py-[120px]">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2">
        <div>
          <Heading label={h.learn.label} title={h.learn.title} id="learn-title" />
          <p data-reveal className="measure mt-4 text-ink-muted">
            {h.learn.body}
          </p>
          <ol className="mt-8 divide-y divide-line rounded-lg border border-line bg-surface">
            {workshopCalendar.map((w) => (
              <li key={w.when} className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:gap-6">
                <span className="t-label w-44 shrink-0 pt-0.5 text-ink-muted">{w.when}</span>
                <span>{w.topic}</span>
              </li>
            ))}
          </ol>
          <TextLink href={h.learn.link.href} label={h.learn.link.label} />
        </div>
        <div className="grid gap-4">
          <div className="relative aspect-[3/2] overflow-hidden rounded-lg bg-night">
            <MediaImage
              file="services/home-manual.png"
              alt="An open home manual with a floor plan, keys and a gate remote"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
          <div className="relative aspect-[3/2] overflow-hidden rounded-lg bg-night">
            <MediaImage
              file="services/workshops.png"
              alt="Residents at a homeowner workshop on inverters"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function ProjectsBand() {
  return (
    <section
      aria-labelledby="projects-title"
      className="relative overflow-hidden bg-night text-night-ink"
    >
      <div className="absolute inset-0">
        <MediaImage file="services/standard-designs.png" alt="" sizes="100vw" />
        <span
          aria-hidden
          className="absolute inset-0 bg-gradient-to-r from-night via-night/70 to-transparent"
        />
      </div>
      <div className="relative mx-auto max-w-6xl px-6 py-[96px] md:py-[160px]">
        <div className="max-w-xl">
          <Heading label={h.projects.label} title={h.projects.title} id="projects-title" dark />
          <p className="measure mt-4 opacity-90">{h.projects.body}</p>
          <TextLink href={h.projects.link.href} label={h.projects.link.label} dark />
        </div>
      </div>
    </section>
  );
}

export function Doors() {
  return (
    <section aria-labelledby="doors-title" className="bg-bg px-6 py-[72px] md:py-[120px]">
      <div className="mx-auto max-w-6xl">
        <Heading label={h.doors.label} title={h.doors.title} id="doors-title" />
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {h.doors.items.map((d) => (
            <li
              key={d.title}
              className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface"
            >
              <div className="relative aspect-[3/2] bg-night">
                <MediaImage file={d.image} alt="" sizes="(min-width: 768px) 33vw, 100vw" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="t-h3">{d.title}</h3>
                <p className="mt-2 flex-1 text-ink-muted">{d.body}</p>
                <Link
                  href={d.cta.href}
                  prefetch={false}
                  className="mt-5 inline-flex h-11 items-center justify-center rounded-pill bg-night px-5 font-medium text-night-ink"
                >
                  {d.cta.label}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function FinalCta() {
  const wa = whatsappHref();
  return (
    <section
      aria-labelledby="final-title"
      className="grain bg-night px-6 py-[72px] text-night-ink md:py-[120px]"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 id="final-title" className="t-h1">
            {h.final.title}
          </h2>
          <p className="mt-3 text-[17px] opacity-85">{h.final.body}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={wa ?? "/contact"} rel="noopener" className="btn-sheen film-cta-primary">
            <MessageCircle aria-hidden className="size-5" strokeWidth={1.75} />
            Send a photo on WhatsApp
          </a>
          <Link href="/services" prefetch={false} className="glass-dark film-cta-secondary">
            Book a service
          </Link>
        </div>
      </div>
    </section>
  );
}
