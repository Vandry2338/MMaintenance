import "server-only";
import { z } from "zod";
import fixture from "./fixtures/products.json";
import { fixturesEnabled, storeDomain } from "./config";
import { numericId } from "./map";
import type { ProductInfo } from "./orders";

const API_VERSION = "2025-01";

const NodesSchema = z.object({
  nodes: z.array(
    z.object({ id: z.string(), tags: z.array(z.string()), productType: z.string() }).nullable(),
  ),
});

/** Tags and product type for each product id (numeric), via the Admin API or the fixtures. */
export async function getProductInfo(productIds: string[]): Promise<Map<string, ProductInfo>> {
  const result = new Map<string, ProductInfo>();
  if (productIds.length === 0) return result;

  if (fixturesEnabled()) {
    for (const p of fixture.products.nodes) {
      const id = numericId(p.id);
      if (productIds.includes(id)) result.set(id, { tags: p.tags, productType: p.productType });
    }
    return result;
  }

  const token = process.env.SHOPIFY_ADMIN_TOKEN;
  if (!token) throw new Error("Shopify Admin API is not configured.");
  const res = await fetch(`https://${storeDomain()}/admin/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
    body: JSON.stringify({
      query:
        "query Tags($ids: [ID!]!) { nodes(ids: $ids) { ... on Product { id tags productType } } }",
      variables: { ids: productIds.map((id) => `gid://shopify/Product/${id}`) },
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Shopify Admin API responded ${res.status}`);
  const body = (await res.json()) as { data?: unknown; errors?: unknown };
  if (body.errors) throw new Error("Shopify Admin API returned errors");
  for (const node of NodesSchema.parse(body.data).nodes) {
    if (node) result.set(numericId(node.id), { tags: node.tags, productType: node.productType });
  }
  return result;
}
