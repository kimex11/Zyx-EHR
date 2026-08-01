import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  // One worker: every spec signs in as the same seeded administrator, so
  // parallel files would interleave sessions for a single account.
  workers: 1,
  retries: 0,
  use: {
    baseURL: "http://localhost:4400",
    trace: "on-first-retry",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["iPhone 14"] } },
  ],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:4400",
    reuseExistingServer: true,
    timeout: 120000,
  },
});
