import { expect, test } from "@playwright/test";

// test:e2e runs the app with SHOPIFY_USE_FIXTURES=1, so these are the fixture products.
test("the services page lists the fixture services", async ({ page }) => {
  await page.goto("/services");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Fixed-price services.");
  for (const title of ["Geyser valve replacement", "Plug point repair", "Gate motor service"]) {
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  }
  await expect(page.getByText("Home Care membership")).toHaveCount(0);
  await expect(page.getByText("R 1 450")).toBeVisible();
});

test("a service page has a Book link to the Shopify checkout", async ({ page }) => {
  await page.goto("/services");
  await page.getByRole("link", { name: /Geyser valve replacement/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Geyser valve replacement");
  await expect(page.getByRole("link", { name: "Book this service" })).toHaveAttribute(
    "href",
    "https://test-store.myshopify.com/cart/4900000001:1",
  );
});

test("an unknown service shows not found", async ({ page }) => {
  const res = await page.goto("/services/does-not-exist");
  expect(res?.status()).toBe(404);
});
