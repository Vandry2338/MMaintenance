import "server-only";
import fixture from "./fixtures/products.json";
import { toServiceCard, type ServiceCard } from "./map";
import { ProductResponseSchema, ProductsResponseSchema, type StorefrontProduct } from "./schema";

/**
 * All Shopify access goes through here (AGENTS.md). Tests and local development without a store
 * set SHOPIFY_USE_FIXTURES=1; it is refused whenever a real store domain is configured.
 */
const API_VERSION = "2025-01";
const DUMMY_DOMAINS = new Set(["", "test-store.myshopify.com"]);

function storeDomain(): string {
  return process.env.SHOPIFY_STORE_DOMAIN ?? "";
}

function fixturesEnabled(): boolean {
  if (process.env.SHOPIFY_USE_FIXTURES !== "1") return false;
  if (!DUMMY_DOMAINS.has(storeDomain())) {
    throw new Error(
      "SHOPIFY_USE_FIXTURES is set but a real store domain is configured. Remove one of them.",
    );
  }
  return true;
}

const PRODUCT_FIELDS = `
  id handle title description productType tags
  featuredImage { url altText width height }
  variants(first: 5) { nodes { id availableForSale price { amount currencyCode } } }
`;

async function storefront(query: string, variables: Record<string, unknown>): Promise<unknown> {
  const domain = storeDomain();
  const token = process.env.SHOPIFY_STOREFRONT_TOKEN;
  if (!domain || !token) throw new Error("Shopify Storefront is not configured.");
  const res = await fetch(`https://${domain}/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": token },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 300 },
  });
  if (!res.ok) throw new Error(`Shopify Storefront responded ${res.status}`);
  const body = (await res.json()) as { data?: unknown; errors?: unknown };
  if (body.errors) throw new Error("Shopify Storefront returned errors");
  return body.data;
}

function fixtureProducts(): StorefrontProduct[] {
  return ProductsResponseSchema.parse(fixture).products.nodes;
}

const isService = (p: StorefrontProduct) => p.tags.includes("service");

/** Products tagged `service`, as cards. */
export async function listServices(): Promise<ServiceCard[]> {
  const products = fixturesEnabled()
    ? fixtureProducts()
    : ProductsResponseSchema.parse(
        await storefront(
          `query Services { products(first: 100, query: "tag:service") { nodes { ${PRODUCT_FIELDS} } } }`,
          {},
        ),
      ).products.nodes;
  return products
    .filter(isService)
    .map((p) => toServiceCard(p, storeDomain() || "test-store.myshopify.com"));
}

/** One service by handle, or null if it does not exist or is not a service. */
export async function getService(handle: string): Promise<ServiceCard | null> {
  if (!/^[a-z0-9][a-z0-9-]{0,254}$/.test(handle)) return null;
  const product = fixturesEnabled()
    ? (fixtureProducts().find((p) => p.handle === handle) ?? null)
    : ProductResponseSchema.parse(
        await storefront(
          `query Service($handle: String!) { product(handle: $handle) { ${PRODUCT_FIELDS} } }`,
          {
            handle,
          },
        ),
      ).product;
  if (!product || !isService(product)) return null;
  return toServiceCard(product, storeDomain() || "test-store.myshopify.com");
}
