import { home } from "@/content/site";
import { cn } from "@/lib/utils";

const layout: Record<string, string> = {
  gate: "md:col-span-2 md:row-span-2",
  pay: "md:col-span-2",
  guarantee: "",
  record: "",
  whatsapp: "md:col-span-4",
};

/** Small looping detail per card; it only runs while the card is on screen (.is-live). */
function Detail({ kind }: { kind: string }) {
  if (kind === "gate" || kind === "whatsapp") {
    return (
      <span aria-hidden className="bento-pulse relative inline-flex size-3">
        <span className="absolute inset-0 rounded-pill bg-accent" />
      </span>
    );
  }
  if (kind === "pay" || kind === "guarantee") {
    return (
      <svg aria-hidden viewBox="0 0 24 24" className="bento-tick size-8 text-accent" fill="none">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
        <path
          d="M7 12.5l3.2 3.2L17 9"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <span aria-hidden className="bento-stack flex flex-col gap-1">
      <span className="h-1.5 w-12 rounded-pill bg-accent" />
      <span className="h-1.5 w-9 rounded-pill bg-line" />
      <span className="h-1.5 w-10 rounded-pill bg-line" />
    </span>
  );
}

export function Promises() {
  const p = home.promises;
  return (
    <section aria-labelledby="promises-title" className="bg-bg px-6 py-[72px] md:py-[120px]">
      <div className="mx-auto max-w-6xl">
        <p className="t-label text-ink-muted">{p.label}</p>
        <h2 id="promises-title" className="t-h2 mt-3">
          {p.title}
        </h2>
        <ul data-bento className="mt-10 grid auto-rows-[minmax(180px,auto)] gap-4 md:grid-cols-4">
          {p.items.map((item) => (
            <li
              key={item.key}
              data-bento-card
              className={cn(
                "flex flex-col justify-between gap-6 rounded-lg border border-line bg-surface p-6 shadow-sm",
                layout[item.key],
              )}
            >
              <Detail kind={item.key} />
              <div>
                <h3 className={cn("t-h3", item.key === "gate" && "md:text-[28px]")}>
                  {item.title}
                </h3>
                <p className="mt-2 text-ink-muted">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
