"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/dialog";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

/** Floating liquid-glass pill. Hides on scroll down, returns on scroll up (DESIGN.md section 5). */
export function SiteHeader() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-4 z-40 flex justify-center px-4 transition-transform duration-[var(--dur-reveal)] ease-[var(--ease-out)]",
        hidden && "-translate-y-[calc(100%+2rem)]",
      )}
    >
      <div className="glass-dark flex w-full max-w-5xl items-center justify-between gap-4 rounded-pill py-2 pl-5 pr-2">
        <Link href="/" className="font-display text-[17px] font-extrabold tracking-[-0.02em]">
          {site.brand}
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {site.nav.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className="relative rounded-pill px-4 py-2 text-[15px] opacity-85 transition-opacity hover:opacity-100"
                  >
                    {item.label}
                    {active ? (
                      <span
                        aria-hidden
                        className="absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-pill bg-night-ink"
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href={site.actions.book.href}
            prefetch={false}
            data-magnetic
            className="hidden rounded-pill bg-accent px-5 py-2.5 text-[15px] font-medium text-accent-ink transition-[filter] hover:brightness-110 md:inline-flex"
          >
            {site.actions.book.label}
          </Link>
          <Sheet>
            <SheetTrigger
              className="inline-flex size-11 items-center justify-center rounded-pill md:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-5" strokeWidth={1.5} aria-hidden />
            </SheetTrigger>
            <SheetContent title="Menu">
              <nav aria-label="Main">
                <ul className="flex flex-col">
                  {site.nav.map((item) => (
                    <li key={item.href}>
                      <SheetClose asChild>
                        <Link href={item.href} className="block border-b border-line py-4 text-lg">
                          {item.label}
                        </Link>
                      </SheetClose>
                    </li>
                  ))}
                </ul>
              </nav>
              <SheetClose
                className="absolute right-3 top-3 rounded-pill p-2 text-ink-muted hover:bg-surface-warm"
                aria-label="Close menu"
              >
                <X className="size-5" strokeWidth={1.5} aria-hidden />
              </SheetClose>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
