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
  "One message. We handle the rest.",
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

test("with motion on, the story holds on screen while the photo grows to full size", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "WhatsApp a photo" })).toBeVisible();
  const story = page.getByRole("region", { name: "How it starts" });
  await story.scrollIntoViewIfNeeded();
  const top = await story.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  const height = await story.evaluate((el) => el.getBoundingClientRect().height);
  // Halfway through the tall section the sticky stage is still pinned to the top of the screen.
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(top + height * 0.5));
  await page.waitForTimeout(400);
  const stage = await story.locator("> div").first().boundingBox();
  expect(Math.abs(stage?.y ?? 99)).toBeLessThan(2);
  // Near the end the photo fills the screen and its caption is shown.
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(top + height * 0.9));
  await expect(page.getByText("One message. We handle the rest.").first()).toBeVisible();
});
