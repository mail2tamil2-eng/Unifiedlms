import { defineConfig, devices } from '@playwright/test';

const PORT = 5199;

export default defineConfig({
  testDir: './tests',
  testIgnore: 'a11y/**', // run by playwright.a11y.config.ts against the Storybook build
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'line',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'off',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npx vite --host 127.0.0.1 --port ${PORT} --strictPort`,
    env: { VITE_E2E_FIXTURES: '1' },
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false, // the server must run with the test fixture enabled
    timeout: 60_000,
  },
});
