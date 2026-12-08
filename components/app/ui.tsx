import Link from "next/link";
import { StatusPill, type StatusTone } from "@/components/ui/status-pill";
import { STATUS_LABEL, type Colour, type JobStatus } from "@/lib/jobs/rules";
import { cn } from "@/lib/utils";

const JOB_TONE: Record<JobStatus, StatusTone> = {
  new: "warn",
  offered: "neutral",
  accepted: "neutral",
  in_progress: "neutral",
  awaiting_extra_payment: "warn",
  completed: "good",
  disputed: "bad",
  signed_off: "good",
  cancelled: "neutral",
};

export function JobPill({ status }: { status: JobStatus }) {
  return <StatusPill tone={JOB_TONE[status]}>{STATUS_LABEL[status]}</StatusPill>;
}

const COLOUR_TONE: Record<Colour, StatusTone> = { green: "good", amber: "warn", red: "bad" };
const COLOUR_WORD: Record<Colour, string> = {
  green: "Valid",
  amber: "Expiring soon",
  red: "Expired or missing",
};

export function ColourPill({ colour, children }: { colour: Colour; children?: React.ReactNode }) {
  return <StatusPill tone={COLOUR_TONE[colour]}>{children ?? COLOUR_WORD[colour]}</StatusPill>;
}

/** Message after a form posts: ?done=… or ?error=… on the page URL. */
export function Notice({ done, error }: { done?: string | string[]; error?: string | string[] }) {
  const d = typeof done === "string" ? done : undefined;
  const e = typeof error === "string" ? error : undefined;
  if (!d && !e) return null;
  return (
    <p
      role={e ? "alert" : "status"}
      className={cn(
        "rounded-md border px-4 py-3 text-[15px]",
        e ? "border-bad/30 bg-bad/10 text-bad" : "border-good/30 bg-good/10 text-good",
      )}
    >
      {e ?? d}
    </p>
  );
}

export function Panel({
  title,
  children,
  className,
  actions,
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
  actions?: React.ReactNode;
}) {
  return (
    <section className={cn("rounded-lg border border-line bg-surface p-5", className)}>
      {title ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{title}</h2>
          {actions}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-[15px]">
      <span className="font-medium">{label}</span>
      {children}
      {hint ? <span className="text-sm text-ink-muted">{hint}</span> : null}
    </label>
  );
}

export const inputClass =
  "h-11 rounded-sm border border-line bg-bg px-3 text-[15px] outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30";
export const textareaClass =
  "min-h-24 rounded-sm border border-line bg-bg px-3 py-2 text-[15px] outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30";
export const btn = {
  primary:
    "inline-flex h-11 items-center justify-center gap-2 rounded-sm bg-accent px-5 font-medium text-accent-ink hover:brightness-110 disabled:opacity-50",
  secondary:
    "inline-flex h-11 items-center justify-center gap-2 rounded-sm border border-line bg-surface px-5 font-medium hover:bg-surface-warm",
  danger:
    "inline-flex h-11 items-center justify-center gap-2 rounded-sm border border-bad/40 bg-bad/10 px-5 font-medium text-bad hover:bg-bad/15",
  big: "inline-flex h-14 w-full items-center justify-center gap-2 rounded-md bg-accent px-5 text-lg font-semibold text-accent-ink active:scale-[0.99]",
};

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-md border border-dashed border-line px-4 py-6 text-center text-ink-muted">
      {children}
    </p>
  );
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-[15px] text-ink-muted hover:text-ink">
      ← {children}
    </Link>
  );
}

export function Dl({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[minmax(7rem,auto)_1fr] gap-x-4 gap-y-2 text-[15px]">
      {items.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-ink-muted">{k}</dt>
          <dd className="min-w-0 break-words">{v ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
