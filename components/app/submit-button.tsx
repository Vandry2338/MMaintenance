"use client";

import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

/** A submit button that shows it is working and cannot be pressed twice. */
export function SubmitButton({
  children,
  className,
  name,
  value,
  pendingLabel = "Working…",
}: {
  children: React.ReactNode;
  className?: string;
  name?: string;
  value?: string;
  pendingLabel?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      aria-busy={pending}
      className={cn(className, pending && "opacity-60")}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
