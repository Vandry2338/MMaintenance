import Link from "next/link";
import { Hero } from "@/components/site/home/hero";
import { Promises } from "@/components/site/home/promises";
import { Statement } from "@/components/site/home/statement";
import { Story } from "@/components/site/home/story";
import { PlanCards } from "@/components/site/plan-cards";
import { home } from "@/content/site";

export default function HomePage() {
  const m = home.membershipTeaser;
  return (
    <>
      <Hero />
      <Story />
      <Statement text={home.statement} />
      <Promises />
      <section
        aria-labelledby="membership-title"
        className="bg-surface-warm px-6 py-[72px] md:py-[120px]"
      >
        <div className="mx-auto max-w-6xl">
          <p className="t-label text-ink-muted">{m.label}</p>
          <h2 id="membership-title" className="t-h2 mt-3">
            {m.title}
          </h2>
          <p data-reveal className="measure mt-4 text-ink-muted">
            {m.body}
          </p>
          <div className="mt-10">
            <PlanCards compact />
          </div>
          <Link
            href={m.link.href}
            className="mt-8 inline-block font-medium text-accent underline-offset-4 hover:underline"
          >
            {m.link.label}
          </Link>
        </div>
      </section>
    </>
  );
}
