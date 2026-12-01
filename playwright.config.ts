import { defineConfig, devices } from "@playwright/test";

/**
 * Browser tests for the two builds, run against finished build folders:
 *
 *  - production (.e2e/production): none of the review copy's tools are there.
 *  - review (.e2e/review): the password screen, both tabs, comments and the
 *    feedback log work. The comment service is always faked in these tests;
 *    they never touch the real Worker.
 *
 * `npm run e2e:build` makes both folders (two full builds), then
 * `npm run test:e2e` runs the tests.
 */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  reporter: "list",
  use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
  projects: [
    { name: "production", testMatch: /production\.spec\.ts/, use: { baseURL: "http://127.0.0.1:3171" } },
    { name: "review", testMatch: /review\.spec\.ts/, use: { baseURL: "http://127.0.0.1:3172" } },
  ],
  webServer: [
    { command: "node scripts/serve-out.mjs .e2e/production 3171", url: "http://127.0.0.1:3171/", reuseExistingServer: false },
    { command: "node scripts/serve-out.mjs .e2e/review 3172", url: "http://127.0.0.1:3172/", reuseExistingServer: false },
  ],
});
