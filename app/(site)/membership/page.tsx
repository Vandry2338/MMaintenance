import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/site/page-intro";
import { PlanCards } from "@/components/site/plan-cards";
import { membership } from "@/content/site";

export const metadata: Metadata = { title: "Membership" };

export default function MembershipPage() {
  return (
    <>
      <PageIntro label={membership.label} title={membership.title} intro={membership.intro} />
      <section
        aria-labelledby="plans-title"
        className="bg-surface-warm px-6 py-[72px] md:py-[120px]"
      >
        <div className="mx-auto max-w-6xl">
          <h2 id="plans-title" className="t-h2">
            Compare plans
          </h2>
          <div className="mt-10">
            <PlanCards />
          </div>
          <Link
            href={membership.cta.href}
            prefetch={false}
            data-magnetic
            className="btn-sheen mt-10 inline-flex rounded-pill bg-accent px-6 py-3 font-medium text-accent-ink"
          >
            {membership.cta.label}
          </Link>
        </div>
      </section>
    </>
  );
}
