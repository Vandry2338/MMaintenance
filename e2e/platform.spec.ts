import { expect, test, type Page } from "@playwright/test";
import { Client } from "pg";
import base from "../lib/shopify/fixtures/order-paid.json";
import { signShopifyBody } from "../lib/shopify/webhook";

// The whole job flow through the real screens (TASKS.md T07 to T17):
// paid order → staff board → assign (with ineligible contractors refused) → contractor accepts,
// checks in, adds photos, completes → customer signs off and rates → payment owed → marked paid
// → home record with guarantee date. Needs Supabase Auth, API and Storage, so it runs in CI.
test.describe.configure({ mode: "serial" });
test.skip(process.env.USE_PLAIN_POSTGRES === "1", "needs local Supabase");

const PASSWORD = "local-dev-only-password";
const PHOTO = "public/media/step-3-work.jpg";
let jobId = "";
let token = "";

async function db<T>(fn: (c: Client) => Promise<T>): Promise<T> {
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  try {
    return await fn(c);
  } finally {
    await c.end();
  }
}

async function signIn(page: Page, email: string, next: string) {
  await page.goto(`/sign-in?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => u.pathname.startsWith(next));
}

const status = (page: Page) => page.locator('p[role="status"]');
const alert = (page: Page) => page.locator('p[role="alert"]');

function nextWorkday(): string {
  const d = new Date(Date.now() + 86_400_000);
  if (d.getUTCDay() === 0) d.setUTCDate(d.getUTCDate() + 1); // the seed estate works Monday to Saturday
  return d.toISOString().slice(0, 10);
}

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "one run of the flow is enough");
});

test("a paid order appears on the staff board with its timeline", async ({ page, request }) => {
  const orderId = String(Date.now());
  const order = {
    ...base,
    id: Number(orderId),
    admin_graphql_api_id: `gid://shopify/Order/${orderId}`,
    name: `#E2E${orderId.slice(-4)}`,
  };
  const body = JSON.stringify(order);
  const res = await request.post("/api/webhooks/shopify/orders-paid", {
    data: body,
    headers: {
      "content-type": "application/json",
      "x-shopify-hmac-sha256": signShopifyBody(body, "e2e-webhook-secret"),
    },
  });
  expect(res.status()).toBe(200);
  const row = await db((c) =>
    c.query(
      `select j.id, j.customer_token from jobs j where shopify_order_id = $1 and trade = 'Plumbing and geysers' order by created_at limit 1`,
      [orderId],
    ),
  );
  expect(row.rows.length).toBe(1);
  jobId = row.rows[0].id;
  token = row.rows[0].customer_token;

  await signIn(page, "staff@example.test", "/staff");
  await expect(page.locator(`a[href="/staff/jobs/${jobId}"]`)).toBeVisible();
  await page.goto(`/staff/jobs/${jobId}`);
  await expect(page.getByText("Job created")).toBeVisible();
});

test("staff see ineligible contractors with reasons, cannot force one, and assign the eligible one", async ({
  page,
}) => {
  await signIn(page, "staff@example.test", "/staff");
  await page.goto(`/staff/jobs/${jobId}`);
  await page.getByText(/Other contractors \(\d+\), not eligible/).click();
  await expect(page.getByText("Does not do Plumbing and geysers").first()).toBeVisible();

  // A forged request for a contractor who does not do the trade is refused on the server.
  const date = nextWorkday();
  await page.locator('form:has(input[name="pick"]) input[name="date"]').fill(date);
  await page
    .locator('input[name="pick"]')
    .first()
    .evaluate((el: HTMLInputElement) => {
      el.value = "00000000-0000-4000-8000-0000000000c2:00000000-0000-4000-8000-0000000000a2";
      el.checked = true;
    });
  await page.getByRole("button", { name: "Offer the job" }).click();
  await expect(alert(page)).toContainText("Not eligible");

  await page.locator('input[name="pick"]:not([disabled])').first().check();
  await page.locator('form:has(input[name="pick"]) input[name="date"]').fill(date);
  await page.getByRole("button", { name: "Offer the job" }).click();
  await expect(status(page)).toContainText("Offered to the contractor");
});

test("the contractor accepts, checks in, needs an after photo, and completes", async ({ page }) => {
  await signIn(page, "contractor1@example.test", "/contractor");
  await page.getByRole("link", { name: /HC-/ }).filter({ hasText: "Offered" }).first().waitFor();
  await page.goto(`/contractor/jobs/${jobId}`);
  await page.getByRole("button", { name: "Accept job" }).click();
  await expect(status(page)).toContainText("Accepted");
  await page.getByRole("button", { name: /check in/i }).click();
  await expect(status(page)).toContainText("Checked in");
  await page.getByRole("button", { name: "Mark complete" }).click();
  await expect(alert(page)).toContainText("after photo");
  await page.locator('form:has(input[value="before"]) input[type=file]').setInputFiles(PHOTO);
  await page.getByRole("button", { name: "Upload before photos" }).click();
  await expect(status(page)).toContainText("before photo");
  await page.locator('form:has(input[value="after"]) input[type=file]').setInputFiles(PHOTO);
  await page.getByRole("button", { name: "Upload after photos" }).click();
  await expect(status(page)).toContainText("after photo");
  await page.getByRole("button", { name: "Mark complete" }).click();
  await expect(status(page)).toContainText("Completed");
});

test("another contractor cannot open the job", async ({ page }) => {
  await signIn(page, "contractor2@example.test", "/contractor");
  const res = await page.goto(`/contractor/jobs/${jobId}`);
  expect(res?.status()).toBe(404);
});

test("the customer signs off and rates; a wrong link shows nothing", async ({ page }) => {
  await page.goto(`/job/${token}`);
  await expect(page.getByText("Before and after")).toBeVisible();
  await page.getByRole("button", { name: "Sign off the work" }).click();
  await expect(status(page)).toContainText("Signed off");
  await page.locator('label:has(input[name="rating"][value="5"])').click();
  await page.getByRole("button", { name: "Send rating" }).click();
  await expect(status(page)).toContainText("Thank you for rating");
  const wrong = await page.goto(`/job/${"A".repeat(43)}`);
  expect(wrong?.status()).toBe(404);
});

test("staff see the payment owed, mark it paid, and the contractor sees it paid", async ({
  page,
  browser,
}) => {
  const payout = await db((c) =>
    c.query(`select amount_cents, commission_cents from payouts where job_id = $1`, [jobId]),
  );
  expect(payout.rows.length).toBe(1);
  await signIn(page, "staff@example.test", "/staff");
  await page.goto("/staff/payouts");
  await page
    .locator('input[name="payout"]')
    .evaluateAll((els: HTMLInputElement[]) => els.forEach((e) => (e.checked = false)));
  const ref = (await db((c) => c.query(`select ref from jobs where id = $1`, [jobId]))).rows[0]
    .ref as string;
  await page.getByLabel(`Select ${ref}`).check();
  await page.getByLabel("Bank batch reference").fill("E2E-BATCH-1");
  await page.getByRole("button", { name: "Mark selected paid" }).click();
  await expect(status(page)).toContainText("marked paid in batch E2E-BATCH-1");
  await expect(page.getByText(ref)).toBeVisible();

  const ctx = await browser.newContext();
  const con = await ctx.newPage();
  await signIn(con, "contractor1@example.test", "/contractor");
  await con.goto("/contractor/earnings");
  await expect(con.getByText(ref).first()).toBeVisible();
  await ctx.close();
});

test("the home record shows the job with its guarantee date", async ({ page }) => {
  const r = await db((c) =>
    c.query(
      `select j.guarantee_until::text as g, h.home_token from jobs j join homes h on h.id = j.home_id where j.id = $1`,
      [jobId],
    ),
  );
  await page.goto(`/home/${r.rows[0].home_token}`);
  await expect(page.getByText(`Guaranteed until ${r.rows[0].g}`)).toBeVisible();
});

test("staff turn an accepted project quote into a deposit link and a balance link", async ({
  page,
}) => {
  await signIn(page, "staff@example.test", "/staff/quotes");
  await page.getByLabel("Project").fill("Kitchen alteration");
  await page.getByLabel("Quote in rand").fill("48500");
  await page.getByLabel("Resident's first name (for the message)").fill("Thandi");
  await page.getByRole("button", { name: "Create payment links" }).click();
  await expect(page.getByText(/Links for P-/)).toBeVisible();
  const message = page.getByLabel("WhatsApp message, ready to send");
  await expect(message).toHaveValue(/R\s?24\s?250/);
  await expect(message).toHaveValue(/before the final day on site/);
  await expect(message).toHaveValue(/test-store\.myshopify\.com\/invoices\/test-P-/);
});
