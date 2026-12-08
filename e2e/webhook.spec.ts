import { expect, test } from "@playwright/test";
import { Client } from "pg";
import base from "../lib/shopify/fixtures/order-paid.json";
import { signShopifyBody } from "../lib/shopify/webhook";

const URL = "/api/webhooks/shopify/orders-paid";
const SECRET = "e2e-webhook-secret"; // matches playwright.config.ts

test.describe.configure({ mode: "serial" });

test("a wrongly signed order is refused with 401", async ({ request }) => {
  const body = JSON.stringify(base);
  const res = await request.post(URL, {
    data: body,
    headers: {
      "content-type": "application/json",
      "x-shopify-hmac-sha256": signShopifyBody(body, "wrong"),
    },
  });
  expect(res.status()).toBe(401);
});

test.describe("with the database", () => {
  // Needs Supabase's API (PostgREST), which only runs with local Supabase in CI.
  test.skip(process.env.USE_PLAIN_POSTGRES === "1", "needs local Supabase");

  test("a signed order creates two jobs, and a repeat creates none", async ({
    request,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "runs once");
    const orderId = String(Date.now());
    const body = JSON.stringify({
      ...base,
      id: Number(orderId),
      admin_graphql_api_id: `gid://shopify/Order/${orderId}`,
    });
    const headers = {
      "content-type": "application/json",
      "x-shopify-hmac-sha256": signShopifyBody(body, SECRET),
    };

    const first = await request.post(URL, { data: body, headers });
    expect(first.status()).toBe(200);
    const second = await request.post(URL, { data: body, headers });
    expect(second.status()).toBe(200);
    expect((await second.json()).summary.duplicate).toBe(true);

    const db = new Client({ connectionString: process.env.DATABASE_URL });
    await db.connect();
    try {
      const { rows } = await db.query(
        "select count(*)::int as n from public.jobs where shopify_order_id = $1",
        [orderId],
      );
      expect(rows[0].n).toBe(2);
    } finally {
      await db.end();
    }
  });
});
