import { describe, expect, it, vi } from "vitest";
import base from "./fixtures/order-paid.json";
import { handleOrderPaid } from "./handle-order-paid";
import { normaliseOrder, PaidOrderSchema, type NormalisedOrder, type ProductInfo } from "./orders";
import { signShopifyBody, verifyShopifyHmac } from "./webhook";

const SECRET = "test-webhook-secret";
const PRODUCTS = new Map<string, ProductInfo>([
  ["9000000001", { tags: ["service"], productType: "Plumbing" }],
  ["9000000002", { tags: ["service"], productType: "Electrical" }],
  ["9000000004", { tags: ["membership"], productType: "Membership" }],
]);

function deps() {
  return {
    secret: SECRET,
    getProductInfo: vi.fn(async () => PRODUCTS),
    processOrder: vi.fn<(order: NormalisedOrder) => Promise<unknown>>(async () => ({
      duplicate: false,
    })),
  };
}

describe("verifyShopifyHmac", () => {
  it("accepts the signature Shopify would send and refuses anything else", () => {
    const body = JSON.stringify(base);
    const sig = signShopifyBody(body, SECRET);
    expect(verifyShopifyHmac(body, sig, SECRET)).toBe(true);
    expect(verifyShopifyHmac(body + " ", sig, SECRET)).toBe(false);
    expect(verifyShopifyHmac(body, signShopifyBody(body, "other"), SECRET)).toBe(false);
    expect(verifyShopifyHmac(body, null, SECRET)).toBe(false);
    expect(verifyShopifyHmac(body, sig, undefined)).toBe(false);
    expect(verifyShopifyHmac(body, "not-base64!!", SECRET)).toBe(false);
  });
});

describe("handleOrderPaid", () => {
  it("answers 401 to a wrong signature and writes nothing", async () => {
    const d = deps();
    const body = JSON.stringify(base);
    const res = await handleOrderPaid(body, signShopifyBody(body, "wrong-secret"), d);
    expect(res.status).toBe(401);
    expect(d.processOrder).not.toHaveBeenCalled();
    expect(d.getProductInfo).not.toHaveBeenCalled();
  });

  it("answers 401 when the header is missing", async () => {
    const d = deps();
    const res = await handleOrderPaid(JSON.stringify(base), null, d);
    expect(res.status).toBe(401);
    expect(d.processOrder).not.toHaveBeenCalled();
  });

  it("passes a valid order with two service lines on as two services for one home", async () => {
    const d = deps();
    const body = JSON.stringify(base);
    const res = await handleOrderPaid(body, signShopifyBody(body, SECRET), d);
    expect(res.status).toBe(200);
    expect(d.getProductInfo).toHaveBeenCalledWith(["9000000001", "9000000002"]);
    const order = d.processOrder.mock.calls[0]![0] as NormalisedOrder;
    expect(order).toMatchObject({
      order_id: "5650000123456",
      order_name: "#1001",
      estate: "Midlands",
      address: "14 Test Avenue, Midstream",
      customer: {
        shopify_id: "7710000123456",
        name: "Test Resident",
        email: "resident1@example.test",
      },
      membership: false,
      extra: null,
    });
    expect(order.services).toEqual([
      {
        line_item_id: "466157049",
        trade: "Plumbing",
        title: "Geyser valve replacement",
        price_cents: 145000,
      },
      {
        line_item_id: "518995019",
        trade: "Electrical",
        title: "Plug point repair",
        price_cents: 80000,
      },
    ]);
  });

  it("answers 400 to a signed body that is not an order", async () => {
    const d = deps();
    const body = JSON.stringify({ hello: "world" });
    const res = await handleOrderPaid(body, signShopifyBody(body, SECRET), d);
    expect(res.status).toBe(400);
    expect(d.processOrder).not.toHaveBeenCalled();
  });
});

describe("normaliseOrder", () => {
  it("keeps an order without an estate, with estate null", () => {
    const order = PaidOrderSchema.parse({ ...base, note_attributes: [] });
    expect(normaliseOrder(order, PRODUCTS).estate).toBeNull();
  });

  it("marks a membership line", () => {
    const order = PaidOrderSchema.parse({
      ...base,
      line_items: [
        { ...base.line_items[0], id: 1, product_id: 9000000004, title: "Home Care membership" },
      ],
    });
    const n = normaliseOrder(order, PRODUCTS);
    expect(n.membership).toBe(true);
    expect(n.services).toEqual([]);
  });

  it("treats an order with job_ref as payment for extra work, not new jobs", () => {
    const order = PaidOrderSchema.parse({
      ...base,
      note_attributes: [{ name: "job_ref", value: "HC-1001" }],
    });
    const n = normaliseOrder(order, PRODUCTS);
    expect(n.services).toEqual([]);
    expect(n.extra).toEqual({ job_ref: "HC-1001", amount_cents: 225000 });
  });

  it("ignores lines for products that are neither a service nor a membership", () => {
    const n = normaliseOrder(PaidOrderSchema.parse(base), new Map());
    expect(n.services).toEqual([]);
    expect(n.membership).toBe(false);
  });
});
