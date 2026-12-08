import { expect, test } from "@playwright/test";

// test:e2e runs the app with SHOPIFY_USE_FIXTURES=1, so these are the fixture products.
test("the services page lists the whole offer by category", async ({ page }) => {
  await page.goto("/services");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Everything your home needs.");
  for (const title of [
    "Geyser valve replaced",
    "Plug point fixed or added",
    "Gate motor serviced",
    "Child-safe home check",
    "Home Care membership",
  ]) {
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
  }
  await expect(
    page.getByRole("heading", { level: 2, name: "Repairs at a fixed price" }),
  ).toBeVisible();
  await expect(page.getByText("R 1 450").first()).toBeVisible();
});

test("a service page has a Book link to the Shopify checkout", async ({ page }) => {
  await page.goto("/services");
  await page.getByRole("link", { name: /Geyser valve replaced/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Geyser valve replaced");
  // The key terms come first: the Book button works only once the resident agrees.
  await expect(page.getByRole("button", { name: "Book this service" })).toBeDisabled();
  await page.getByLabel(/I have read these points/).check();
  // One checkout with two lines: the job and the R 99 booking fee.
  await expect(page.getByRole("link", { name: "Book this service" })).toHaveAttribute(
    "href",
    /^https:\/\/test-store\.myshopify\.com\/cart\/4900000001:1,\d+:1$/,
  );
  await expect(page.getByText("Plus a R 99 booking fee. Members pay no booking fee.")).toBeVisible();
});

test("an unknown service shows not found", async ({ page }) => {
  const res = await page.goto("/services/does-not-exist");
  expect(res?.status()).toBe(404);
});

test("a quote-only service offers a quote instead of a Book link", async ({ page }) => {
  await page.goto("/services/painting-quote");
  await expect(page.getByRole("link", { name: "Book this service" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Ask for a quote" })).toBeVisible();
});
