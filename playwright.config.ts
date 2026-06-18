import { defineConfig, devices } from '@playwright/test';

/**
 * Three independent projects:
 *   - api     : pure HTTP tests against automationexercise.com/api (no browser)
 *   - e2e     : browser user-flow tests against automationexercise.com
 *   - iframe  : the local reverse-proxy harness demo (needs server.js)
 *
 * Run a single project:  npx playwright test --project=api
 */
const SITE = 'https://automationexercise.com';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  timeout: 60_000,
  expect: { timeout: 15_000 },

  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },

  projects: [
    {
      name: 'api',
      testDir: './tests/api',
      use: { baseURL: SITE },
    },
    {
      name: 'e2e',
      testDir: './tests/e2e',
      use: { ...devices['Desktop Chrome'], baseURL: SITE },
    },
    {
      name: 'iframe',
      testDir: './tests/iframe',
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:3000' },
    },
  ],

  // Only the iframe project needs the local server; reuse it if already running.
  webServer: {
    command: 'node server.js',
    url: 'http://localhost:3000/__embed',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
