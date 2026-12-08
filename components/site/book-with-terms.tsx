"use client";

import Link from "next/link";
import { useId, useState } from "react";

/**
 * The Book button with the key terms beside it. The resident ticks a box before the link to the
 * checkout works, so the terms are drawn to their attention before they pay (CPA s49).
 * Without JavaScript the plain link shows, with the terms directly above it.
 */
export function BookWithTerms({
  href,
  label,
  title,
  points,
  agree,
  termsLink,
}: {
  href: string;
  label: string;
  title: string;
  points: readonly string[];
  agree: string;
  termsLink: string;
}) {
  const [ok, setOk] = useState(false);
  const id = useId();
  const btn =
    "ember-cta inline-flex h-12 w-full items-center justify-center rounded-xl px-6 font-semibold sm:w-auto";
  return (
    <div className="flex w-full flex-col gap-4 rounded-2xl border border-line bg-surface p-5">
      <h2 className="t-h3">{title}</h2>
      <ul className="flex flex-col gap-2 text-[15px] leading-6 text-ink-muted">
        {points.map((p) => (
          <li key={p} className="flex gap-2">
            <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
            {p}
          </li>
        ))}
      </ul>
      <Link href="/terms" className="w-fit text-[15px] font-medium text-accent underline underline-offset-4">
        {termsLink}
      </Link>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-[15px] font-medium">
        <input
          id={id}
          type="checkbox"
          checked={ok}
          onChange={(e) => setOk(e.target.checked)}
          className="mt-1 size-4 shrink-0 accent-[var(--accent)]"
        />
        {agree}
      </label>
      <noscript>
        <a href={href} className={btn}>
          {label}
        </a>
      </noscript>
      <div className="js-only">
        {ok ? (
          <a href={href} data-magnetic className={btn}>
            {label}
          </a>
        ) : (
          <button type="button" disabled className={`${btn} cursor-not-allowed opacity-50`}>
            {label}
          </button>
        )}
      </div>
    </div>
  );
}
