import { expect, test } from "@playwright/test";

const PAGES = [
  { path: "/", heading: /Your home,\s*looked after\./ },
  { path: "/how-it-works", heading: "From a WhatsApp to a finished job." },
  { path: "/membership", heading: "Plans for every kind of home." },
  { path: "/contact", heading: "Talk to us." },
];

for (const p of PAGES) {
  test(`${p.path} shows its main heading and the navigation`, async ({ page, isMobile }) => {
    await page.goto(p.path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.heading);
    if (isMobile) {
      await page.getByRole("button", { name: "Open menu" }).click();
      const nav = page.getByRole("navigation", { name: "Main" });
      await expect(nav).toBeVisible();
      await expect(nav.getByRole("link", { name: "Membership" })).toBeVisible();
      await page.getByRole("button", { name: "Close menu" }).click();
      await expect(page.getByRole("link", { name: "Book a service" }).last()).toBeVisible();
    } else {
      const nav = page.getByRole("navigation", { name: "Main" });
      await expect(nav).toBeVisible();
      await expect(nav.getByRole("link", { name: "How it works" })).toBeVisible();
    }
    await expect(page.getByRole("navigation", { name: "Footer" })).toBeAttached();
  });
}

const HOME_SECTIONS = [
  "Four steps, one person to call.",
  "Report it on WhatsApp",
  "A cleared contractor arrives",
  "The work, recorded",
  "Done, and guaranteed",
  "What you can count on.",
  "Gate-ready",
  "Your home record",
  "Looked after all year.",
  "Home Care",
  "Premium",
];

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("every home page section is shown in its final state without scroll animation", async ({
    page,
  }) => {
    await page.goto("/");
    // No pinning: the story stays a plain list.
    await expect(page.locator("[data-story]")).not.toHaveClass(/story--cinematic/);
    for (const text of HOME_SECTIONS) {
      const el = page.getByText(text, { exact: true }).first();
      await el.scrollIntoViewIfNeeded();
      await expect(el).toBeVisible();
      const opacity = await el.evaluate((node) => {
        let n: Element | null = node;
        let o = 1;
        while (n) {
          o *= Number(getComputedStyle(n).opacity);
          n = n.parentElement;
        }
        return o;
      });
      expect(opacity, text).toBe(1);
    }
    await expect(page.locator("[data-statement] [data-word]").first()).toHaveCSS("opacity", "1");
  });
});

test.describe("with JavaScript turned off", () => {
  test.use({ javaScriptEnabled: false });

  for (const p of PAGES) {
    test(`${p.path} has all of its content`, async ({ page }) => {
      await page.goto(p.path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.heading);
      if (p.path === "/") {
        for (const text of HOME_SECTIONS)
          await expect(page.getByText(text, { exact: true }).first()).toBeVisible();
      }
    });
  }
});

test("with motion on, the story pins and the hero headline is visible", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "checked on desktop");
  await page.goto("/");
  await expect(page.locator("[data-story]")).toHaveClass(/story--cinematic/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
