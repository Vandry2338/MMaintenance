import "server-only";
import { bookingFee, isBuyable, offers, priceLabel, takesBookingFee, type Offer } from "@/content/catalogue";
import { listCheckoutLinks, type CheckoutLink } from "@/lib/shopify";
import { withBookingFee } from "@/lib/shopify/map";

export type OfferView = Offer & { label: string; checkoutUrl: string | null; bookingFee: boolean };

/**
 * The catalogue with live Shopify checkout links merged in by handle.
 * If Shopify cannot be reached the site still shows everything, without Book buttons.
 */
export async function loadOffers(): Promise<{ items: OfferView[]; shopifyOk: boolean }> {
  let links = new Map<string, CheckoutLink>();
  let shopifyOk = true;
  try {
    links = await listCheckoutLinks();
  } catch (error) {
    shopifyOk = false;
    console.error("Could not load Shopify checkout links", error);
  }
  return {
    shopifyOk,
    items: offers.map((o) => {
      const link = isBuyable(o) ? links.get(o.handle) : undefined;
      const fee = takesBookingFee(o) ? (links.get(bookingFee.handle)?.checkoutUrl ?? null) : null;
      const url = link?.checkoutUrl ?? null;
      return {
        ...o,
        label: priceLabel(o.price),
        checkoutUrl: url ? withBookingFee(url, fee) : null,
        bookingFee: Boolean(url && fee),
      };
    }),
  };
}

export async function loadOffer(handle: string): Promise<OfferView | null> {
  if (!/^[a-z0-9][a-z0-9-]{0,254}$/.test(handle)) return null;
  const { items } = await loadOffers();
  return items.find((o) => o.handle === handle) ?? null;
}
