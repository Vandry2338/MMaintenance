import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

describe("createPaymentLink", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  it("returns a test link without calling Shopify when fixtures are on", async () => {
    vi.stubEnv("SHOPIFY_USE_FIXTURES", "1");
    vi.stubEnv("SHOPIFY_STORE_DOMAIN", "test-store.myshopify.com");
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { createPaymentLink } = await import("./draft-orders");
    const link = await createPaymentLink({
      title: "Deposit: Kitchen",
      amountCents: 2_425_000,
      reference: "P-1",
      kind: "deposit",
    });
    expect(link.invoiceUrl).toBe("https://test-store.myshopify.com/invoices/test-P-1-deposit");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("sends one custom line at the exact amount, with the reference attached", async () => {
    vi.stubEnv("SHOPIFY_USE_FIXTURES", "");
    vi.stubEnv("SHOPIFY_STORE_DOMAIN", "test-store.myshopify.com");
    vi.stubEnv("SHOPIFY_ADMIN_TOKEN", "test-token");
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          data: {
            draftOrderCreate: {
              draftOrder: {
                name: "#D12",
                invoiceUrl: "https://test-store.myshopify.com/invoices/abc",
              },
              userErrors: [],
            },
          },
        }),
      ),
    );
    const { createPaymentLink } = await import("./draft-orders");
    const link = await createPaymentLink({
      title: "Balance: Kitchen",
      amountCents: 2_425_050,
      reference: "P-1",
      kind: "balance",
    });
    expect(link).toEqual({
      name: "#D12",
      invoiceUrl: "https://test-store.myshopify.com/invoices/abc",
    });
    const sent = JSON.parse(String(fetchSpy.mock.calls[0]![1]!.body));
    expect(sent.variables.input.lineItems[0].originalUnitPrice).toBe("24250.50");
    expect(sent.variables.input.customAttributes).toContainEqual({ key: "job_ref", value: "P-1" });
  });

  it("refuses an empty amount", async () => {
    vi.stubEnv("SHOPIFY_USE_FIXTURES", "1");
    const { createPaymentLink } = await import("./draft-orders");
    await expect(
      createPaymentLink({ title: "x", amountCents: 0, reference: "P-1", kind: "deposit" }),
    ).rejects.toThrow();
  });
});
