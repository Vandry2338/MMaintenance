import type { ReactNode } from "react";

/**
 * React Bits "Cloudlight" template: content between two vertical hairlines, sections separated
 * by a dashed rule. Gives a page the template's drafting-table structure.
 */
export function Rail({
  children,
  id,
  className,
  divider = false,
  "aria-labelledby": labelledBy,
}: {
  children: ReactNode;
  id?: string;
  className?: string;
  divider?: boolean;
  "aria-labelledby"?: string;
}): ReactNode {
  const line = "pointer-events-none absolute inset-y-0 z-[1] w-px bg-border";
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`${divider ? "border-t border-dashed border-border" : ""} ${className ?? ""}`}
    >
      <div className="mx-auto w-full max-w-[calc(1200px+6rem)] px-5 sm:px-12">
        <div className="relative">
          <span aria-hidden className={`${line} left-0`} />
          <span aria-hidden className={`${line} right-0`} />
          {children}
        </div>
      </div>
    </section>
  );
}
