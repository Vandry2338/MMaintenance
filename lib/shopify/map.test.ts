import { describe, expect, it } from "vitest";
import fixture from "./fixtures/products.json";
import { amountToCents, checkoutUrlFor, formatRand, toServiceCard, withBookingFee } from "./map";
import { ProductsResponseSchema } from "./schema";

const products = ProductsResponseSchema.parse(fixture).products.nodes;

describe("toServiceCard", () => {
  it("maps a Storefront product fixture to card data", () => {
    const card = toServiceCard(products[0]!, "test-store.myshopify.com");
    expect(card).toEqual({
      handle: "geyser-valve-replacement",
      title: "Geyser valve replaced",
      trade: "Plumbing and geysers",
      description:
        "A leaking pressure-control, safety or vacuum valve replaced on your geyser. Includes: One valve, supplied; Pressure test; Before and after photos.",
      priceCents: 145000,
      priceLabel: "R 1 450",
      checkoutUrl: "https://test-store.myshopify.com/cart/4900000001:1",
      image: {
        src: "services/plumbing-geysers.png",
        alt: "Geyser valve replaced",
        remote: false,
      },
    });
  });

  it("prefers the Shopify product image when there is one", () => {
    const p = {
      ...products[1]!,
      featuredImage: {
        url: "https://cdn.shopify.com/x.jpg",
        altText: "A plug point",
        width: 800,
        height: 600,
      },
    };
    expect(toServiceCard(p, "s.myshopify.com").image).toEqual({
      src: "https://cdn.shopify.com/x.jpg",
      alt: "A plug point",
      remote: true,
    });
  });

  it("gives no checkout link when nothing is for sale", () => {
    const p = {
      ...products[2]!,
      variants: { nodes: [{ ...products[2]!.variants.nodes[0]!, availableForSale: false }] },
    };
    expect(toServiceCard(p, "s.myshopify.com").checkoutUrl).toBeNull();
  });
});

describe("money", () => {
  it("converts amounts to whole cents without floating-point errors", () => {
    expect(amountToCents("1450.0")).toBe(145000);
    expect(amountToCents("0.29")).toBe(29);
    expect(amountToCents("19.9")).toBe(1990);
    expect(amountToCents("7")).toBe(700);
    expect(() => amountToCents("-5")).toThrow();
  });
  it("formats rand with spaces between thousands", () => {
    expect(formatRand(145000)).toBe("R 1 450");
    expect(formatRand(12345650)).toBe("R 123 456.50");
  });
  it("refuses an odd variant id in a checkout link", () => {
    expect(() => checkoutUrlFor("s.myshopify.com", "gid://shopify/ProductVariant/abc")).toThrow();
  });
});

describe("withBookingFee", () => {
  const job = "https://s.myshopify.com/cart/4900000001:1";
  it("adds the fee as a second line on the same checkout", () => {
    expect(withBookingFee(job, "https://s.myshopify.com/cart/4900000099:1")).toBe(
      "https://s.myshopify.com/cart/4900000001:1,4900000099:1",
    );
  });
  it("leaves the link alone when there is no fee product", () => {
    expect(withBookingFee(job, null)).toBe(job);
  });
  it("never mixes two stores", () => {
    expect(withBookingFee(job, "https://other.myshopify.com/cart/4900000099:1")).toBe(job);
  });
});
