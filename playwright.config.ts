import { defineConfig } from "@playwright/test";

process.loadEnvFile();

export default defineConfig({
  testDir: "./e2e",
  timeout: 30000,
  expect: { timeout: 10000 },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: "html",
  use: { baseURL: "http://localhost:3000", trace: "on-first-retry" },
  webServer: {
    command: "rm -f data/e2e.db && pnpm db:push && pnpm start",
    url: "http://localhost:3000/login",
    reuseExistingServer: false,
    env: {
      ...process.env,
      TURSO_DATABASE_URL: "file:./data/e2e.db",
      ORIGIN: "http://localhost:3000",
    },
  },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
});
