import Link from "next/link";
import { footer, site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="bg-night pb-28 pt-16 text-night-ink md:pb-16">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-[1.3fr_repeat(3,1fr)]">
        <div className="flex flex-col gap-2">
          <span className="font-display text-2xl font-extrabold tracking-[-0.02em]">
            {site.brand}
          </span>
          <span className="opacity-75">{footer.note}</span>
          <span className="text-sm opacity-60">{site.estate}, Gauteng</span>
        </div>
        <nav aria-label="Footer" className="contents">
          {footer.columns.map((col) => (
            <div key={col.title}>
              <p className="t-label opacity-60">{col.title}</p>
              <ul className="mt-3 flex flex-col gap-2">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} prefetch={false} className="opacity-80 hover:opacity-100">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );
}
