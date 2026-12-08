import { z } from "zod";
import { amountToCents } from "./map";

// The parts of Shopify's orders/paid payload we use. Unknown fields are ignored.
const MoneySet = z.object({ shop_money: z.object({ amount: z.string() }) });
const Address = z
  .object({
    address1: z.string().nullish(),
    address2: z.string().nullish(),
    city: z.string().nullish(),
    phone: z.string().nullish(),
    first_name: z.string().nullish(),
    last_name: z.string().nullish(),
  })
  .nullish();

export const PaidOrderSchema = z.object({
  id: z.union([z.number(), z.string()]).transform(String),
  // Text form of the id: safe even if a numeric id ever exceeds JavaScript's exact range.
  admin_graphql_api_id: z.string().nullish(),
  name: z.string().nullish(),
  email: z.string().nullish(),
  phone: z.string().nullish(),
  note_attributes: z.array(z.object({ name: z.string(), value: z.string().nullish() })).default([]),
  customer: z
    .object({
      id: z.union([z.number(), z.string()]).transform(String).nullish(),
      admin_graphql_api_id: z.string().nullish(),
      first_name: z.string().nullish(),
      last_name: z.string().nullish(),
      email: z.string().nullish(),
      phone: z.string().nullish(),
    })
    .nullish(),
  shipping_address: Address,
  billing_address: Address,
  line_items: z.array(
    z.object({
      id: z.union([z.number(), z.string()]).transform(String),
      product_id: z.union([z.number(), z.string()]).transform(String).nullish(),
      title: z.string(),
      quantity: z.number().int().positive(),
      price_set: MoneySet,
      total_discount_set: MoneySet.nullish(),
    }),
  ),
});
export type PaidOrder = z.infer<typeof PaidOrderSchema>;

export type ProductInfo = { tags: string[]; productType: string };

export type NormalisedOrder = {
  order_id: string;
  order_name: string | null;
  estate: string | null;
  customer: {
    shopify_id: string | null;
    name: string | null;
    email: string | null;
    phone: string | null;
  };
  address: string | null;
  services: Array<{ line_item_id: string; trade: string; title: string; price_cents: number }>;
  membership: boolean;
  extra: { job_ref: string; amount_cents: number } | null;
};

function attribute(order: PaidOrder, name: string): string | null {
  const found = order.note_attributes.find((a) => a.name.trim().toLowerCase() === name);
  const value = found?.value?.trim();
  return value ? value : null;
}

/** "gid://shopify/Order/123" → "123". */
function idFrom(gid: string | null | undefined): string | null {
  const m = gid?.match(/\/(\d+)$/);
  return m?.[1] ?? null;
}

function joinName(first?: string | null, last?: string | null): string | null {
  const name = [first, last].filter(Boolean).join(" ").trim();
  return name || null;
}

/** Line total in cents after the line's discounts. */
function lineCents(line: PaidOrder["line_items"][number]): number {
  const gross = amountToCents(line.price_set.shop_money.amount) * line.quantity;
  const discount = line.total_discount_set
    ? amountToCents(line.total_discount_set.shop_money.amount)
    : 0;
  return Math.max(0, gross - discount);
}

/**
 * Turns a verified order into what the database function needs (SPEC.md section 9).
 * `products` maps Shopify product id to its tags and product type (looked up via lib/shopify).
 */
export function normaliseOrder(
  order: PaidOrder,
  products: Map<string, ProductInfo>,
): NormalisedOrder {
  const address = order.shipping_address ?? order.billing_address;
  const addressText = address
    ? [address.address1, address.address2, address.city]
        .map((p) => p?.trim())
        .filter(Boolean)
        .join(", ") || null
    : null;

  const services: NormalisedOrder["services"] = [];
  let membership = false;
  let extraCents = 0;
  const jobRef = attribute(order, "job_ref");

  for (const line of order.line_items) {
    const info = line.product_id ? products.get(line.product_id) : undefined;
    const tags = (info?.tags ?? []).map((t) => t.toLowerCase());
    if (jobRef) {
      // An extra-work draft order pays for one job; its lines are not new services.
      extraCents += lineCents(line);
    } else if (tags.includes("service")) {
      services.push({
        line_item_id: line.id,
        trade: info?.productType || "General",
        title: line.title,
        price_cents: lineCents(line),
      });
    } else if (tags.includes("membership")) {
      membership = true;
    }
  }

  return {
    order_id: idFrom(order.admin_graphql_api_id) ?? order.id,
    order_name: order.name ?? null,
    estate: attribute(order, "estate"),
    customer: {
      shopify_id: idFrom(order.customer?.admin_graphql_api_id) ?? order.customer?.id ?? null,
      name:
        joinName(order.customer?.first_name, order.customer?.last_name) ??
        joinName(address?.first_name, address?.last_name),
      email: order.customer?.email ?? order.email ?? null,
      phone: order.customer?.phone ?? order.phone ?? address?.phone ?? null,
    },
    address: addressText,
    services,
    membership,
    extra: jobRef ? { job_ref: jobRef, amount_cents: extraCents } : null,
  };
}

/** Product ids on the order, to look up their tags. */
export function productIdsOf(order: PaidOrder): string[] {
  return [
    ...new Set(order.line_items.map((l) => l.product_id).filter((id): id is string => Boolean(id))),
  ];
}
