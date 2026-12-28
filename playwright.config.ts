import { defineConfig, devices } from "@playwright/test";
import { loadProjectEnvFiles } from "./tests/load-project-env";

loadProjectEnvFiles();

const authStatePath = "tests/e2e/.auth/admin.json";

export default defineConfig({
  testDir: "tests/e2e",
  globalTeardown: "./tests/e2e/global-teardown.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "on-first-retry",
    channel: process.env.PLAYWRIGHT_CHANNEL === "chrome" ? "chrome" : undefined,
    extraHTTPHeaders: {
      Origin: "http://127.0.0.1:3000",
    },
  },
  webServer: {
    command: "node scripts/run-e2e-dev-server.mjs",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: false,
    timeout: 120_000,
  },
  projects: [
    {
      name: "setup",
      testMatch: /auth\.setup\.ts/,
    },
    {
      name: "desktop",
      dependencies: ["setup"],
      testIgnore: [/auth\.setup\.ts/, /phase04-admin-workflows\.spec\.ts/],
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        launchOptions: { channel: process.env.PLAYWRIGHT_CHANNEL === "chrome" ? "chrome" : undefined },
      },
    },
    {
      name: "mobile",
      dependencies: ["setup"],
      testIgnore: [/auth\.setup\.ts/, /phase04-admin-workflows\.spec\.ts/],
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 393, height: 852 },
        isMobile: true,
        launchOptions: { channel: process.env.PLAYWRIGHT_CHANNEL === "chrome" ? "chrome" : undefined },
      },
    },
    {
      name: "desktop-authenticated",
      dependencies: ["setup"],
      testMatch: /phase04-admin-workflows\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        storageState: authStatePath,
        launchOptions: { channel: process.env.PLAYWRIGHT_CHANNEL === "chrome" ? "chrome" : undefined },
      },
    },
  ],
});