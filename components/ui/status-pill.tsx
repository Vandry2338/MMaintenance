import { CircleAlert, CircleCheck, CircleDot, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export type StatusTone = "good" | "warn" | "bad" | "neutral";

const toneClass: Record<StatusTone, string> = {
  good: "text-good border-good/30 bg-good/10",
  warn: "text-warn border-warn/30 bg-warn/10",
  bad: "text-bad border-bad/30 bg-bad/10",
  neutral: "text-ink-muted border-line bg-surface-warm",
};

const toneIcon = { good: CircleCheck, warn: Clock, bad: CircleAlert, neutral: CircleDot };

/** Status is never colour alone: every pill has a word and an icon (DESIGN.md section 3). */
export function StatusPill({
  tone,
  children,
  className,
}: {
  tone: StatusTone;
  children: React.ReactNode;
  className?: string;
}) {
  const Icon = toneIcon[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-0.5 text-sm font-medium transition-colors duration-[var(--dur-app)] [&_svg]:size-4",
        toneClass[tone],
        className,
      )}
    >
      <Icon aria-hidden strokeWidth={1.5} />
      {children}
    </span>
  );
}
