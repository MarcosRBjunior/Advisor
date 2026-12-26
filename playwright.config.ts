import { defineConfig, devices } from "@playwright/test";

const port = 3217;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${port}`,
    locale: "pt-BR",
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: devices["Desktop Chrome"] }],
  webServer: {
    command: `npm run start -- --port ${port}`,
    port,
    reuseExistingServer: false,
    // An empty key selects sample weather, even with a local .env file.
    env: { PLACES_PROVIDER: "fixture", OPENWEATHER_API_KEY: "" },
  },
});
