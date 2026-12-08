import { expect, test } from "@playwright/test";

const PASSWORD = "local-dev-only-password";
// Signing in needs Supabase Auth, which runs in CI (local Supabase). On the plain-Postgres
// fallback there is no auth server, so only the signed-out checks can run there.
const noAuthServer = process.env.USE_PLAIN_POSTGRES === "1";

test("a signed-out visitor is sent from /staff to sign in", async ({ page }) => {
  await page.goto("/staff");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fstaff$/);
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("a signed-out visitor is sent from /contractor to sign in", async ({ page }) => {
  await page.goto("/contractor/earnings");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fcontractor%2Fearnings$/);
});

test.describe("signed in", () => {
  test.skip(noAuthServer, "needs Supabase Auth");

  async function signIn(page: import("@playwright/test").Page, email: string, next: string) {
    await page.goto(`/sign-in?next=${encodeURIComponent(next)}`);
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();
  }

  test("a contractor is refused at /staff", async ({ page }) => {
    await signIn(page, "contractor1@example.test", "/contractor");
    await expect(page.getByRole("heading", { name: "My jobs" })).toBeVisible();
    await page.goto("/staff");
    await expect(page).toHaveURL(/\/forbidden$/);
  });

  test("staff can open the staff console", async ({ page }) => {
    await signIn(page, "staff@example.test", "/staff");
    await expect(page.getByRole("heading", { name: "Jobs" })).toBeVisible();
  });

  test("a wrong password is refused without saying why", async ({ page }) => {
    await page.goto("/sign-in");
    await page.getByLabel("Email").fill("staff@example.test");
    await page.getByLabel("Password").fill("wrong-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    // Next.js adds its own empty role="alert" route announcer, so pick the alert by its text.
    await expect(
      page.getByRole("alert").filter({ hasText: "That email and password did not match." }),
    ).toBeVisible();
  });
});
