import { expect, test } from "@playwright/test";

test("home page loads with a main heading", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
