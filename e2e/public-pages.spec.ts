import { expect, test } from "@playwright/test";

const PAGES = [
  { path: "/", heading: "Never chase a contractor again." },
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
  "Water coming through the kitchen light 😩",
  "One message.",
  "Cleared.",
  "Fixed.",
  "Done.",
  "Public liability insurance checked",
  "Sign off the work",
  "What you can count on.",
  "Gate-ready",
  "Your home record",
  "A home that is looked after, not just fixed.",
  "Six ways to start.",
  "Twenty repairs. One price each.",
  "One platform, three doors.",
  "Home Care",
  "Premium",
];

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("every home page section is shown in its final state without scroll animation", async ({
    page,
  }) => {
    await page.goto("/");
    // No pinning: the film stays a plain column of scenes.
    await expect(page.locator("[data-film]")).not.toHaveClass(/film--cinematic/);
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

test("with motion on, the film pins, shows the hook first and reaches the last scene", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("[data-film]")).toHaveClass(/film--cinematic/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "WhatsApp a photo" })).toBeVisible();
  await expect(page.getByText("Done.", { exact: true })).toBeHidden();
  await expect(page.locator("[data-film-scene]")).toHaveCount(5);
  // A little way in, the stage is held at the top of the screen and the second scene shows.
  for (let i = 0; i < 3; i++) {
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(150);
  }
  const stage = await page.locator("[data-film-stage]").boundingBox();
  expect(Math.abs(stage?.y ?? 99)).toBeLessThan(2);
  // Scroll through the rest of the film; the last scene and its card become visible.
  for (let i = 0; i < 14; i++) {
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(150);
  }
  await expect(page.getByText("Done.", { exact: true })).toBeVisible();
  await expect(page.getByText("Sign off the work")).toBeVisible();
});
