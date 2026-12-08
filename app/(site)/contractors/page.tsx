import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SubmitButton } from "@/components/app/submit-button";
import { PageIntro } from "@/components/site/page-intro";
import { AppShowcase } from "@/components/templates/app-showcase";
import { FeatureRows } from "@/components/templates/feature-rows";
import { offerByHandle, offers, priceLabel } from "@/content/catalogue";
import type { PhotoId } from "@/lib/iw/photos";
import { contractorsPage as c } from "@/content/pages";
import { applyAsContractor } from "./actions";

export const metadata: Metadata = { title: "Join as a contractor", description: c.intro };

const TRADES = Array.from(
  new Set(offers.filter((o) => o.kind === "service").map((o) => o.trade)),
).sort();
const job = offerByHandle(c.appScreens.jobHandle);
const WHY_PHOTOS: PhotoId[] = ["film-2-message", "step-2-arrive", "film-1-hook", "film-5-done"];
const input =
  "h-12 rounded-sm border border-line bg-bg px-3 outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ContractorsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const sent = sp.sent === "1";
  const error = typeof sp.error === "string" ? sp.error : null;
  return (
    <>
      <PageIntro label={c.label} title={c.title} intro={c.intro} image={{ file: "step-3-work.png", alt: "A technician at work in a Midstream home" }} />
      <AppShowcase
        id="app"
        title={c.appTitle}
        intro={c.appIntro}
        steps={c.appSteps}
        screens={{
          ...c.appScreens,
          job: job?.title ?? "",
          earnings: c.appScreens.earnings.map((e) => {
            const o = offerByHandle(e.handle);
            return { job: o?.title ?? e.handle, price: o ? priceLabel(o.price) : "", state: e.state };
          }),
        }}
      />
      <FeatureRows id="why" title={c.whyTitle} rows={c.why.map((w, i) => ({ ...w, photo: WHY_PHOTOS[i] ?? "step-3-work" }))} />
      <section
        id="apply"
        aria-labelledby="apply-title"
        className="scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32 lg:px-10"
      >
        <div className="mx-auto grid max-w-[1440px] gap-10 rounded-[28px] bg-muted p-6 sm:p-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16 lg:p-14">
          <div>
            <h2 id="apply-title" className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.02] text-balance">
              {c.formTitle}
            </h2>
            <p className="mt-3 text-ink-muted">{c.formIntro}</p>
            <h3 className="t-h3 mt-8">{c.needTitle}</h3>
            <ul className="mt-3 flex flex-col gap-2">
              {c.need.map((n) => (
                <li key={n} className="flex gap-2">
                  <Check aria-hidden className="mt-1 size-4 shrink-0 text-accent" strokeWidth={2} />
                  {n}
                </li>
              ))}
            </ul>
          </div>
          {sent ? (
            <p
              role="status"
              className="self-start rounded-2xl border border-good/30 bg-good/10 p-6 text-lg text-good"
            >
              {c.thanks}
            </p>
          ) : (
            <form
              action={applyAsContractor}
              className="grid gap-4 rounded-2xl bg-surface p-6 shadow-card sm:grid-cols-2 sm:p-8"
            >
              {error ? (
                <p
                  role="alert"
                  className="rounded-md border border-bad/30 bg-bad/10 px-4 py-3 text-bad sm:col-span-2"
                >
                  {error}
                </p>
              ) : null}
              <label className="flex flex-col gap-1.5">
                <span className="font-medium">Company name</span>
                <input name="company_name" required className={input} autoComplete="organization" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-medium">Your name</span>
                <input name="contact_name" required className={input} autoComplete="name" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-medium">Mobile</span>
                <input name="phone" required type="tel" className={input} autoComplete="tel" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-medium">Email</span>
                <input name="email" required type="email" className={input} autoComplete="email" />
              </label>
              <fieldset className="sm:col-span-2">
                <legend className="font-medium">Trades</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {TRADES.map((t) => (
                    <label
                      key={t}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-pill border border-line bg-bg px-3 py-2 text-[15px] has-[:checked]:border-accent has-[:checked]:bg-accent/10"
                    >
                      <input
                        type="checkbox"
                        name="trades"
                        value={t}
                        className="accent-[var(--accent)]"
                      />{" "}
                      {t}
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset className="flex flex-col gap-2">
                <legend className="font-medium">Public liability insurance?</legend>
                <div className="mt-1 flex gap-4">
                  <label className="flex items-center gap-2">
                    <input type="radio" name="insurance" value="yes" required /> Yes
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="radio" name="insurance" value="no" /> Not yet
                  </label>
                </div>
              </fieldset>
              <label className="flex flex-col gap-1.5">
                <span className="font-medium">How many technicians?</span>
                <input name="technicians" inputMode="numeric" className={input} />
              </label>
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="font-medium">Estates you already work in</span>
                <input
                  name="estates"
                  className={input}
                  placeholder="e.g. Midstream Estate, Midstream Hill"
                />
              </label>
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="font-medium">Anything else?</span>
                <textarea
                  name="note"
                  className="min-h-24 rounded-sm border border-line bg-bg px-3 py-2"
                />
              </label>
              <label className="flex items-start gap-3 sm:col-span-2">
                <input
                  type="checkbox"
                  name="agreement"
                  value="yes"
                  required
                  className="mt-1 size-4 shrink-0 accent-[var(--accent)]"
                />
                <span>
                  {c.agreementLabel}{" "}
                  <Link href="/contractors/agreement" className="font-medium text-accent underline underline-offset-4">
                    {c.agreementLink}
                  </Link>
                </span>
              </label>
              <label aria-hidden className="absolute -left-[9999px]">
                Website
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
              <div className="sm:col-span-2">
                <SubmitButton
                  className="ember-cta inline-flex h-12 items-center rounded-xl px-6 font-semibold"
                  pendingLabel="Sending…"
                >
                  Send application
                </SubmitButton>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
