import { Mail, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import { PageIntro } from "@/components/site/page-intro";
import { whatsappHref } from "@/components/site/whatsapp";
import { contact, site } from "@/content/site";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  const wa = whatsappHref();
  const email = site.contact.email;
  return (
    <>
      <PageIntro label={contact.label} title={contact.title} intro={contact.intro} image={{ file: "film-5-done.png", alt: "A resident smiling at her phone in a sunlit kitchen" }} />
      <section aria-labelledby="ways-title" className="bg-bg px-6 py-[72px] md:py-[120px]">
        <div className="mx-auto max-w-6xl">
          <h2 id="ways-title" className="t-h2">
            Ways to reach us
          </h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            <li className="rounded-lg border border-line bg-surface p-6">
              <MessageCircle aria-hidden className="size-6 text-accent" strokeWidth={1.5} />
              <h3 className="t-h3 mt-4">WhatsApp</h3>
              {wa ? (
                <a
                  href={wa}
                  rel="noopener"
                  className="mt-2 inline-block font-medium text-accent underline-offset-4 hover:underline"
                >
                  {site.actions.whatsapp.label}
                </a>
              ) : (
                <p className="mt-2 text-ink-muted">Number: {site.toBeConfirmed.toLowerCase()}</p>
              )}
            </li>
            <li className="rounded-lg border border-line bg-surface p-6">
              <Mail aria-hidden className="size-6 text-accent" strokeWidth={1.5} />
              <h3 className="t-h3 mt-4">Email</h3>
              {email ? (
                <a
                  href={`mailto:${email}`}
                  className="mt-2 inline-block font-medium text-accent underline-offset-4 hover:underline"
                >
                  {email}
                </a>
              ) : (
                <p className="mt-2 text-ink-muted">Address: {site.toBeConfirmed.toLowerCase()}</p>
              )}
            </li>
          </ul>
          <p className="mt-6 text-ink-muted">
            Hours: {site.contact.hours ?? site.toBeConfirmed.toLowerCase()}
          </p>
        </div>
      </section>
    </>
  );
}
