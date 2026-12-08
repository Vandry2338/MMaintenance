import {
  normaliseOrder,
  PaidOrderSchema,
  productIdsOf,
  type NormalisedOrder,
  type ProductInfo,
} from "./orders";
import { verifyShopifyHmac } from "./webhook";

export type OrderPaidDeps = {
  secret: string | undefined;
  getProductInfo: (ids: string[]) => Promise<Map<string, ProductInfo>>;
  processOrder: (order: NormalisedOrder) => Promise<unknown>;
  log?: (message: string, detail?: unknown) => void;
};

/**
 * The orders/paid webhook, without Next.js so it can be unit tested (SPEC.md section 9).
 * Nothing is read from the body until the signature matches.
 */
export async function handleOrderPaid(
  rawBody: string,
  hmacHeader: string | null,
  deps: OrderPaidDeps,
): Promise<{ status: number; body: Record<string, unknown> }> {
  if (!verifyShopifyHmac(rawBody, hmacHeader, deps.secret)) {
    return { status: 401, body: { error: "invalid signature" } };
  }
  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    return { status: 400, body: { error: "invalid json" } };
  }
  const parsed = PaidOrderSchema.safeParse(json);
  if (!parsed.success) {
    deps.log?.("orders/paid payload did not match the expected shape", parsed.error.issues);
    return { status: 400, body: { error: "unexpected payload" } };
  }
  const products = await deps.getProductInfo(productIdsOf(parsed.data));
  const order = normaliseOrder(parsed.data, products);
  const summary = await deps.processOrder(order);
  return { status: 200, body: { ok: true, summary } };
}
