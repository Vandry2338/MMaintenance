import { z } from "zod";

// Storefront API shapes we rely on. Every response is validated before use (AGENTS.md).
export const MoneySchema = z.object({ amount: z.string(), currencyCode: z.string() });

export const ProductSchema = z.object({
  id: z.string(),
  handle: z.string(),
  title: z.string(),
  description: z.string(),
  productType: z.string(),
  tags: z.array(z.string()),
  featuredImage: z
    .object({
      url: z.string().url(),
      altText: z.string().nullable(),
      width: z.number(),
      height: z.number(),
    })
    .nullable(),
  variants: z.object({
    nodes: z.array(z.object({ id: z.string(), availableForSale: z.boolean(), price: MoneySchema })),
  }),
});
export type StorefrontProduct = z.infer<typeof ProductSchema>;

export const ProductsResponseSchema = z.object({
  products: z.object({ nodes: z.array(ProductSchema) }),
});
export const ProductResponseSchema = z.object({ product: ProductSchema.nullable() });
