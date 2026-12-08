const DUMMY_DOMAINS = new Set(["", "test-store.myshopify.com"]);

export function storeDomain(): string {
  return process.env.SHOPIFY_STORE_DOMAIN ?? "";
}

/** Fixtures replace Shopify in tests and local development; refused when a real store is configured. */
export function fixturesEnabled(): boolean {
  if (process.env.SHOPIFY_USE_FIXTURES !== "1") return false;
  if (!DUMMY_DOMAINS.has(storeDomain())) {
    throw new Error(
      "SHOPIFY_USE_FIXTURES is set but a real store domain is configured. Remove one of them.",
    );
  }
  return true;
}
