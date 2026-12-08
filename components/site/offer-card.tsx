import Link from "next/link";
import type { Offer } from "@/content/catalogue";
import { priceLabel } from "@/content/catalogue";
import { cn } from "@/lib/utils";
import { MediaImage } from "./media";

/** One product: photo, trade, title, one line and the price. Links to its page. */
export function OfferCard({
  offer,
  size = "md",
  className,
}: {
  offer: Offer;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <Link
      href={`/services/${offer.handle}`}
      prefetch={false}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface transition-[transform,box-shadow] duration-[var(--dur-app)] md:hover:-translate-y-0.5 md:hover:shadow-sm",
        className,
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-night",
          size === "lg" ? "aspect-[4/3]" : size === "sm" ? "aspect-[16/10]" : "aspect-[3/2]",
        )}
      >
        <MediaImage
          file={offer.photo ?? offer.image}
          fallback={offer.image}
          alt=""
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="transition-transform duration-700 md:group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="t-small text-ink-muted">
          {offer.trade === "Membership" ? "Membership" : offer.trade}
        </p>
        <h3 className={cn(size === "sm" ? "text-lg font-semibold leading-snug" : "t-h3")}>
          {offer.title}
        </h3>
        {size !== "sm" ? <p className="text-[15px] text-ink-muted">{offer.summary}</p> : null}
        <p className="t-num mt-auto pt-2 text-xl">{priceLabel(offer.price)}</p>
      </div>
    </Link>
  );
}
