import { defineConfig, devices } from "@playwright/test";

const PORT = 4321;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: `http://localhost:${PORT}`, locale: "en-US", timezoneId: "America/New_York" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    // 360px wide: the narrowest common phone, so layouts that fit here fit everywhere
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 360, height: 780 } } },
  ],
  // Serves the static export exactly as a CDN would. Run `pnpm build` first.
  webServer: { command: `pnpm exec serve out -l ${PORT} --no-clipboard`, port: PORT, reuseExistingServer: !process.env.CI },
});
