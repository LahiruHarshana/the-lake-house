import { defineConfig, devices } from "@playwright/test";
import { loadProjectEnvFiles } from "./tests/load-project-env";

loadProjectEnvFiles();

const baseURL = process.env.CREATIVE_QA_BASE_URL || "http://127.0.0.1:3002";

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: /(creative-01-qa|public-phase02|creative-03-rooms|creative-04-public|creative-05-stability)\.spec\.ts/,
  fullyParallel: true,
  workers: process.env.CREATIVE_QA_WORKERS ? Number(process.env.CREATIVE_QA_WORKERS) : undefined,
  retries: 0,
  use: {
    baseURL,
    trace: "on-first-retry",
    channel: process.env.PLAYWRIGHT_CHANNEL === "chrome" ? "chrome" : process.env.CI ? undefined : "chrome",
    launchOptions: {
      channel: process.env.PLAYWRIGHT_CHANNEL === "chrome" ? "chrome" : process.env.CI ? undefined : "chrome",
    },
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 393, height: 852 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});