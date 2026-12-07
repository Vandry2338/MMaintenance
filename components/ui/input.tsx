import * as React from "react";
import { cn } from "@/lib/utils";

export const fieldClass =
  "w-full rounded-sm border border-line bg-surface px-3 text-ink placeholder:text-ink-muted transition-[border-color,box-shadow] duration-[var(--dur-press)] hover:border-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-bad";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(fieldClass, "h-11", className)} {...props} />;
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(fieldClass, "min-h-28 py-2", className)} {...props} />;
}
