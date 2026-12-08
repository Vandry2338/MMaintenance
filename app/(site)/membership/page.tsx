import type { Metadata } from "next";
import Link from "next/link";
import { MediaImage } from "@/components/site/media";
import { PageIntro } from "@/components/site/page-intro";
import { PlanCards } from "@/components/site/plan-cards";
import { membershipFaq, tierColumns, tierRows } from "@/content/membership-table";
import { membership } from "@/content/site";

export const metadata: Metadata = { title: "Membership" };

export default function MembershipPage() {
  return (
    <>
      <PageIntro label={membership.label} title={membership.title} intro={membership.intro} image={{ file: "home-exterior.png", alt: "A modern Midstream home at dusk" }} />
      <section
        aria-labelledby="plans-title"
        className="bg-surface-warm px-6 py-[72px] md:py-[120px]"
      >
        <div className="mx-auto max-w-6xl">
          <h2 id="plans-title" className="t-h2">
            Choose a plan
          </h2>
          <div className="mt-10">
            <PlanCards animate={false} />
          </div>
        </div>
      </section>
      <section aria-labelledby="compare-title" className="bg-bg px-6 py-[72px] md:py-[120px]">
        <div className="mx-auto max-w-6xl">
          <h2 id="compare-title" className="t-h2">
            Compare everything
          </h2>
          <div className="mt-8 overflow-x-auto rounded-lg border border-line bg-surface">
            <table className="w-full min-w-[640px] text-left text-[15px]">
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="p-4 font-medium text-ink-muted">
                    <span className="sr-only">Feature</span>
                  </th>
                  {tierColumns.map((c) => (
                    <th key={c} scope="col" className="t-h3 p-4">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tierRows.map((r) => (
                  <tr key={r.label} className="border-b border-line last:border-0">
                    <th scope="row" className="p-4 font-medium">
                      {r.label}
                    </th>
                    {r.values.map((v, i) => (
                      <td key={i} className={`p-4 ${v === "—" ? "text-ink-muted" : ""}`}>
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section
        aria-labelledby="landlord-title"
        className="bg-surface-warm px-6 py-[72px] md:py-[120px]"
      >
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2 md:items-center">
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-night">
            <MediaImage
              file="services/move-in.png"
              alt="Keys handed over on a kitchen counter, boxes in the living room"
              sizes="(min-width: 768px) 50vw, 100vw"
            />
          </div>
          <div>
            <p className="t-label text-ink-muted">For landlords</p>
            <h2 id="landlord-title" className="t-h2 mt-3">
              Landlord plan
            </h2>
            <p className="t-num mt-3 text-3xl">R 2 490 a year per home</p>
            <p className="measure mt-4 text-ink-muted">
              Your tenant reports faults to us, you approve and pay, and the home is inspected with
              photos when a tenant moves in and out.
            </p>
            <Link
              href="/services/landlord-plan"
              prefetch={false}
              className="mt-6 inline-flex h-11 items-center rounded-pill bg-night px-5 font-medium text-night-ink"
            >
              Choose the landlord plan
            </Link>
          </div>
        </div>
      </section>
      <section aria-labelledby="mfaq-title" className="bg-bg px-6 py-[72px] md:py-[120px]">
        <div className="mx-auto max-w-3xl">
          <h2 id="mfaq-title" className="t-h2">
            Questions
          </h2>
          <dl className="mt-8 divide-y divide-line">
            {membershipFaq.map((f) => (
              <div key={f.q} className="py-5">
                <dt className="t-h3">{f.q}</dt>
                <dd className="mt-2 text-ink-muted">{f.a}</dd>
              </div>
            ))}
          </dl>
          <Link
            href={membership.cta.href}
            prefetch={false}
            data-magnetic
            className="ember-cta mt-10 inline-flex rounded-xl px-6 py-3 font-medium"
          >
            {membership.cta.label}
          </Link>
        </div>
      </section>
    </>
  );
}
