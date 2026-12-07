import { expect, test } from "@playwright/test";

// The style guide is staff-only, so this needs Supabase Auth (CI with local Supabase).
test.skip(process.env.USE_PLAIN_POSTGRES === "1", "needs Supabase Auth");

for (const width of [375, 1440]) {
  test(`style guide renders at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/sign-in?next=%2Fstaff%2Fstyleguide");
    await page.getByLabel("Email").fill("staff@example.test");
    await page.getByLabel("Password").fill("local-dev-only-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("heading", { name: "Style guide" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Liquid glass" })).toBeVisible();
    const shot = await page.screenshot({ fullPage: true });
    await testInfo.attach(`styleguide-${width}`, { body: shot, contentType: "image/png" });
  });
}
