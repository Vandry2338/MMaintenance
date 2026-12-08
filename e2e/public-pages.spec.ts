import { expect, test } from "@playwright/test";

const PAGES = [
  { path: "/", heading: "Never chase a contractor again." },
  { path: "/how-it-works", heading: "From a WhatsApp to a finished job." },
  { path: "/membership", heading: "Plans for every kind of home." },
  { path: "/contact", heading: "Talk to us." },
  { path: "/terms", heading: "Terms for residents" },
  { path: "/contractors/agreement", heading: "Contractor agreement" },
  { path: "/privacy", heading: "Privacy notice" },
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
  "Never chase a contractor again.",
  "One message.",
  "Twelve trades. One number.",
  "Checked before anyone is sent.",
  "Public liability insurance",
  "From photo to signed off.",
  "Twenty repairs. One price each.",
  "One visit before the moment that matters.",
  "A home that\u2019s looked after, not just fixed.",
  "Home Care",
  "Premium",
  "One platform, four doors.",
  "The questions that come up before the first job.",
]

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("every home page section is shown in its final state without scroll animation", async ({
    page,
  }) => {
    await page.goto("/");
    // Let hydration settle: reduced motion swaps animated wrappers for plain ones.
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(300);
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

test("with motion on, the hero film pins and moves through its scenes as you scroll", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Never chase a contractor again.");
  await expect(page.getByRole("link", { name: "WhatsApp a photo" })).toBeVisible();
  const hero = page.locator("#hero");
  // The first frame is drawn on the canvas before the film counts as ready.
  await expect(hero).toHaveAttribute("data-state", "ready", { timeout: 15000 });
  const travel = await hero.evaluate((el) => el.getBoundingClientRect().height - window.innerHeight);
  expect(travel).toBeGreaterThan(0);
  const beatOpacity = (text: string) =>
    page
      .locator(".ch-beat", { hasText: text })
      .evaluate((el) => Number(getComputedStyle(el).opacity));
  expect(await beatOpacity("06:12. Water through the kitchen light.")).toBeGreaterThan(0.9);
  // About 43% of the way through, the stage is pinned and the "cleared" scene has taken over.
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(travel * 0.43));
  await expect.poll(() => beatOpacity("Cleared at your gate."), { timeout: 10000 }).toBeGreaterThan(0.9);
  expect(await beatOpacity("06:12. Water through the kitchen light.")).toBeLessThan(0.1);
  const stage = await hero.locator("[data-hero-stage]").boundingBox();
  expect(Math.abs(stage?.y ?? 99)).toBeLessThan(2);
  // Scrolling back brings the opening scene back: the film runs in reverse too.
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect
    .poll(() => beatOpacity("06:12. Water through the kitchen light."), { timeout: 10000 })
    .toBeGreaterThan(0.9);
});
