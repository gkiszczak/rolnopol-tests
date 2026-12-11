import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: env.isCI,
  retries: env.isCI ? 2 : 0,
  workers: env.isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },

  // CI: shards write blob reports, merged into one HTML report by the workflow.
  reporter: env.isCI
    ? [['blob'], ['github'], ['list']]
    : [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }]],

  globalSetup: './src/config/global-setup.ts',

  use: {
    baseURL: env.baseUrl,
    testIdAttribute: 'data-testid',
    // fail a stuck click/fill/goto fast with a precise message, instead of burning the whole test timeout
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    locale: 'en-US',
  },

  projects: [
    {
      name: 'api',
      testDir: './tests/api',
      // pure HTTP tests - no browser is launched
    },
    {
      name: 'ui-chromium',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mocked-chromium',
      testDir: './tests/mocked',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
