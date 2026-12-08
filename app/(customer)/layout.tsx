import Link from "next/link";
import { site } from "@/content/site";

export const dynamic = "force-dynamic";

/** Customer pages open from a private link, so they stay out of search engines. */
export const metadata = { robots: { index: false, follow: false } };

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-app className="min-h-dvh bg-bg text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <Link href="/" className="font-display text-[17px] font-extrabold tracking-[-0.02em]">
            {site.brand}
          </Link>
          <span className="text-sm text-ink-muted">Private page</span>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-6">{children}</main>
    </div>
  );
}
