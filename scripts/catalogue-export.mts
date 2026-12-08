/**
 * Writes the Shopify files from content/catalogue.ts:
 *   docs/shopify-products.csv           import this in Shopify admin → Products → Import
 *   lib/shopify/fixtures/products.json  the offline catalogue used by tests and local runs
 * Run: node --experimental-strip-types scripts/catalogue-export.mts
 */
import { writeFileSync } from "node:fs";
import { bookingFee, isBuyable, offers, type Offer } from "../content/catalogue.ts";

const buyable = offers.filter(isBuyable);

// Keep the three original fixture products first, with their original ids, so links stay stable.
const firstHandles = ["geyser-valve-replacement", "plug-point-repair", "gate-motor-service"];
const ordered: Offer[] = [
  ...firstHandles.map((h) => buyable.find((o) => o.handle === h)!),
  ...buyable.filter((o) => !firstHandles.includes(o.handle)),
];

// The booking fee is sold only alongside a job: last, tagged `fee`, never shown as a service.
const fee: Offer = {
  handle: bookingFee.handle,
  title: bookingFee.title,
  category: "repairs",
  trade: "Booking fee",
  kind: "info",
  summary: "Booking fee for one job. Members pay no booking fee.",
  includes: ["Booking, gate registration and scheduling", "Your job on your home record"],
  price: { kind: "fixed", cents: bookingFee.cents },
  image: "",
  wave: 1,
};
ordered.push(fee);

const amount = (o: Offer) =>
  o.price.kind === "fixed" || o.price.kind === "from" ? (o.price.cents / 100).toFixed(2) : "0.00";
const tag = (o: Offer) =>
  o.handle === bookingFee.handle
    ? "fee"
    : o.kind === "membership"
      ? "membership"
      : o.kind === "event"
        ? "event"
        : "service";
const describe = (o: Offer) => `${o.summary} Includes: ${o.includes.join("; ")}.`;

const fixture = {
  products: {
    nodes: ordered.map((o, i) => ({
      id: `gid://shopify/Product/${9000000001 + i}`,
      handle: o.handle,
      title: o.title,
      description: describe(o),
      productType: o.trade,
      tags: [tag(o)],
      featuredImage: null,
      variants: {
        nodes: [
          {
            id: `gid://shopify/ProductVariant/${4900000001 + i}`,
            availableForSale: true,
            price: { amount: amount(o), currencyCode: "ZAR" },
          },
        ],
      },
    })),
  },
};
writeFileSync("lib/shopify/fixtures/products.json", JSON.stringify(fixture, null, 2) + "\n");

const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const head = [
  "Handle",
  "Title",
  "Body (HTML)",
  "Vendor",
  "Type",
  "Tags",
  "Published",
  "Variant Price",
  "Variant Requires Shipping",
  "Variant Taxable",
  "Variant Inventory Policy",
  "Status",
];
const rows = ordered.map((o) => [
  o.handle,
  o.title,
  `<p>${o.summary}</p><ul>${o.includes.map((x) => `<li>${x}</li>`).join("")}</ul>`,
  "Estate Home Care",
  o.trade,
  o.handle === bookingFee.handle ? "fee" : [tag(o), o.category, `wave-${o.wave}`].join(", "),
  "TRUE",
  amount(o),
  "FALSE",
  "TRUE",
  "continue",
  "active",
]);
writeFileSync(
  "docs/shopify-products.csv",
  [head, ...rows].map((r) => r.map(esc).join(",")).join("\n") + "\n",
);
console.log(`Wrote ${ordered.length} products.`);
