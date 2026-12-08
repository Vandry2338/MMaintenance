import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Checks Shopify's X-Shopify-Hmac-Sha256 header: base64 HMAC-SHA256 of the raw body with the
 * webhook secret. Compared in constant time. Any missing piece means "not verified".
 */
export function verifyShopifyHmac(
  rawBody: string,
  header: string | null,
  secret: string | undefined,
): boolean {
  if (!header || !secret) return false;
  const expected = createHmac("sha256", secret).update(rawBody, "utf8").digest();
  let given: Buffer;
  try {
    given = Buffer.from(header, "base64");
  } catch {
    return false;
  }
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** For tests and fixtures: the header Shopify would send for this body. */
export function signShopifyBody(rawBody: string, secret: string): string {
  return createHmac("sha256", secret).update(rawBody, "utf8").digest("base64");
}
