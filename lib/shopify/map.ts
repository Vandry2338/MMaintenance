import type { StorefrontProduct } from "./schema";

export type ServiceCard = {
  handle: string;
  title: string;
  trade: string;
  description: string;
  priceCents: number;
  priceLabel: string;
  checkoutUrl: string | null;
  image: { src: string; alt: string; remote: boolean } | null;
};

/** Rands as a whole-cent integer, without floating-point maths on money. */
export function amountToCents(amount: string): number {
  const m = amount.trim().match(/^(\d+)(?:\.(\d{1,2})\d*)?$/);
  if (!m) throw new Error(`Unexpected amount: ${amount}`);
  return Number(m[1]) * 100 + Number((m[2] ?? "0").padEnd(2, "0"));
}

/** "R 1 450" or "R 1 450.50", South African style with a space between thousands. */
export function formatRand(cents: number): string {
  const rands = Math.floor(cents / 100);
  const c = cents % 100;
  const whole = String(rands).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return c === 0 ? `R ${whole}` : `R ${whole}.${String(c).padStart(2, "0")}`;
}

/** Numeric id from a Storefront global id, e.g. gid://shopify/ProductVariant/123 → "123". */
export function numericId(gid: string): string {
  const id = gid.split("/").pop() ?? "";
  if (!/^\d+$/.test(id)) throw new Error(`Unexpected Shopify id: ${gid}`);
  return id;
}

/** Shopify cart permalink: goes straight to checkout for one unit of the variant. */
export function checkoutUrlFor(storeDomain: string, variantGid: string): string {
  return `https://${storeDomain}/cart/${numericId(variantGid)}:1`;
}

/**
 * Adds one booking fee to a checkout link: Shopify cart permalinks take several
 * "variant:quantity" pairs, so the resident sees the job and the fee as two lines.
 * Both links must be cart permalinks on the same store; otherwise the job link is returned as is.
 */
export function withBookingFee(checkoutUrl: string, feeUrl: string | null): string {
  if (!feeUrl) return checkoutUrl;
  const job = /^(https:\/\/[^/]+\/cart\/)(\d+:\d+)$/.exec(checkoutUrl);
  const fee = /^(https:\/\/[^/]+\/cart\/)(\d+:\d+)$/.exec(feeUrl);
  if (!job || !fee || job[1] !== fee[1]) return checkoutUrl;
  return `${job[1]}${job[2]},${fee[2]}`;
}

/** Fallback photographs from ASSETS.md, by trade (the product type in Shopify). */
const TRADE_IMAGES: Record<string, string> = {
  plumbing: "plumbing-geysers.png",
  "plumbing and geysers": "plumbing-geysers.png",
  electrical: "electrical.png",
  "compliance certificates": "compliance-certificates.png",
  handyman: "handyman.png",
  "roof, gutters and waterproofing": "roof-gutters.png",
  roofing: "roof-gutters.png",
  painting: "painting.png",
  "gate and garage motors": "gate-garage-motors.png",
  "pool equipment": "pool-equipment.png",
  solar: "solar.png",
  "solar, inverters and batteries": "solar.png",
  "air conditioning": "air-conditioning.png",
  water: "water.png",
  appliances: "appliances.png",
};

export function fallbackImageFor(trade: string): string | null {
  const file = TRADE_IMAGES[trade.trim().toLowerCase()];
  return file ? `services/${file}` : null;
}

export function toServiceCard(product: StorefrontProduct, storeDomain: string): ServiceCard {
  const variant =
    product.variants.nodes.find((v) => v.availableForSale) ?? product.variants.nodes[0];
  const priceCents = variant ? amountToCents(variant.price.amount) : 0;
  const fallback = fallbackImageFor(product.productType);
  return {
    handle: product.handle,
    title: product.title,
    trade: product.productType,
    description: product.description,
    priceCents,
    priceLabel: formatRand(priceCents),
    checkoutUrl: variant?.availableForSale ? checkoutUrlFor(storeDomain, variant.id) : null,
    image: product.featuredImage
      ? {
          src: product.featuredImage.url,
          alt: product.featuredImage.altText ?? product.title,
          remote: true,
        }
      : fallback
        ? { src: fallback, alt: product.title, remote: false }
        : null,
  };
}
