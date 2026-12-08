"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/staff", label: "Jobs" },
  { href: "/staff/contractors", label: "Contractors" },
  { href: "/staff/quotes", label: "Project quotes" },
  { href: "/staff/payouts", label: "Payments owed" },
  { href: "/staff/homes", label: "Homes" },
];

export function StaffNav() {
  const path = usePathname();
  return (
    <nav aria-label="Staff" className="order-last w-full overflow-x-auto md:order-none md:w-auto">
      <ul className="flex gap-1">
        {ITEMS.map((i) => {
          const active =
            i.href === "/staff"
              ? path === "/staff" || path.startsWith("/staff/jobs")
              : path.startsWith(i.href);
          return (
            <li key={i.href}>
              <Link
                href={i.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 items-center whitespace-nowrap rounded-sm px-3 text-[15px]",
                  active ? "bg-night text-night-ink" : "hover:bg-surface-warm",
                )}
              >
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
