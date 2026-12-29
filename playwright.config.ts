import { defineConfig, devices } from '@playwright/test';

const PORT = 5199;
/** A second dev server with sign-in on (VITE_SIGN_IN=1, D-32), for the sign-in tests. */
const SIGN_IN_PORT = 5198;
const SIGN_IN_SPEC = 'sign-in.spec.ts';

export default defineConfig({
  testDir: './tests',
  // tests/a11y runs through playwright.a11y.config.ts against the Storybook build, so each project leaves it out.
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'line',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'off',
  },
  projects: [
    // The app as it ships: it opens signed in as the demo Org Admin.
    { name: 'chromium', testIgnore: ['a11y/**', SIGN_IN_SPEC], use: { ...devices['Desktop Chrome'] } },
    // The sign-in page, Sign out and the signed-out guards, which VITE_SIGN_IN=1 brings back.
    { name: 'sign-in', testMatch: SIGN_IN_SPEC, use: { ...devices['Desktop Chrome'], baseURL: `http://127.0.0.1:${SIGN_IN_PORT}` } },
  ],
  webServer: [
    {
      command: `npx vite --host 127.0.0.1 --port ${PORT} --strictPort`,
      env: { VITE_E2E_FIXTURES: '1' },
      url: `http://127.0.0.1:${PORT}`,
      reuseExistingServer: false, // the server must run with the test fixture enabled
      timeout: 60_000,
    },
    {
      command: `npx vite --host 127.0.0.1 --port ${SIGN_IN_PORT} --strictPort`,
      env: { VITE_E2E_FIXTURES: '1', VITE_SIGN_IN: '1' },
      url: `http://127.0.0.1:${SIGN_IN_PORT}`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
