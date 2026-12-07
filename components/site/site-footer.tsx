import Link from "next/link";
import { footer, site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="bg-night pb-28 pt-16 text-night-ink md:pb-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <span className="font-display text-2xl font-extrabold tracking-[-0.02em]">
            {site.brand}
          </span>
          <span className="opacity-75">{footer.note}</span>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {footer.links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="opacity-80 hover:opacity-100">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
