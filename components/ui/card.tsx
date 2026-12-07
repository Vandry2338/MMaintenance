import * as React from "react";
import { cn } from "@/lib/utils";

/** Solid card. Lifts 2px on hover on desktop when interactive. */
export function Card({
  className,
  interactive = false,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { interactive?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-md border border-line bg-surface p-5 text-ink",
        interactive &&
          "transition-[transform,box-shadow] duration-[var(--dur-app)] ease-out md:hover:-translate-y-0.5 md:hover:shadow-sm",
        className,
      )}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("t-h3", className)} {...props} />;
}
