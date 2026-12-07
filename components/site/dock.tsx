import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { site } from "@/content/site";
import { whatsappHref } from "./whatsapp";

/** Phone-only floating glass dock: the two main actions always one thumb away. */
export function Dock() {
  const wa = whatsappHref();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
      <div className="glass-dark flex items-center gap-2 rounded-pill p-1.5">
        <Link
          href={site.actions.book.href}
          prefetch={false}
          className="flex h-12 flex-1 items-center justify-center rounded-pill bg-accent font-medium text-accent-ink"
        >
          {site.actions.book.label}
        </Link>
        {wa ? (
          <a
            href={wa}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-pill font-medium"
            rel="noopener"
          >
            <MessageCircle className="size-5" strokeWidth={1.5} aria-hidden />
            {site.actions.whatsapp.label}
          </a>
        ) : (
          <Link
            href="/contact"
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-pill font-medium"
          >
            <MessageCircle className="size-5" strokeWidth={1.5} aria-hidden />
            {site.actions.whatsapp.label}
          </Link>
        )}
      </div>
    </div>
  );
}
