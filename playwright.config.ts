import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.PORT ?? 3100);
// Locally you can point at an installed Chrome with PW_CHROME_PATH; CI installs Playwright's Chromium.
const executablePath = process.env.PW_CHROME_PATH || undefined;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["html", { open: "never" }], ["list"]] : "list",
  use: { baseURL: `http://localhost:${port}`, trace: "retain-on-failure" },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"], launchOptions: { executablePath } } },
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        launchOptions: { executablePath },
      },
    },
  ],
  webServer: {
    command: `npm run build && npx next start -p ${port}`,
    port,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
    // Tests never call Shopify: the app serves the fixture catalogue (lib/shopify).
    env: {
      SHOPIFY_USE_FIXTURES: "1",
      SHOPIFY_STORE_DOMAIN: "test-store.myshopify.com",
      SHOPIFY_WEBHOOK_SECRET: "e2e-webhook-secret",
    },
  },
});
