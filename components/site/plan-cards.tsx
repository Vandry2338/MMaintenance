import { Check } from "lucide-react";
import Link from "next/link";
import { membership, site } from "@/content/site";
import { cn } from "@/lib/utils";

/** The three plans. They start stacked and fan out as they scroll into view (DESIGN.md section 1). */
export function PlanCards({
  compact = false,
  animate = true,
}: {
  compact?: boolean;
  animate?: boolean;
}) {
  return (
    <ul data-stack={animate ? "" : undefined} className="grid gap-4 md:grid-cols-3">
      {membership.plans.map((plan, i) => (
        <li
          key={plan.name}
          data-stack-card={animate ? "" : undefined}
          className={cn(
            "flex flex-col gap-5 rounded-lg border border-line bg-surface p-6 shadow-lg",
            i === 1 && "md:-translate-y-3",
          )}
        >
          <div>
            <h3 className="t-h3">{plan.name}</h3>
            <p className="mt-1 text-ink-muted">{plan.for}</p>
          </div>
          <p className="t-num text-2xl">
            {plan.price ?? (
              <span className="text-ink-muted">Price: {site.toBeConfirmed.toLowerCase()}</span>
            )}
          </p>
          {compact ? null : (
            <ul className="flex flex-1 flex-col gap-2">
              {plan.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <Check aria-hidden className="mt-1 size-4 shrink-0 text-accent" strokeWidth={2} />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          )}
          <Link
            href={`/services/${plan.handle}`}
            prefetch={false}
            className={cn(
              "inline-flex h-11 items-center justify-center rounded-pill px-5 font-medium",
              i === 1 ? "bg-accent text-accent-ink" : "border border-line bg-bg",
            )}
          >
            Choose {plan.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
