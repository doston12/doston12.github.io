import { defineConfig, devices } from '@playwright/test';

/** BASE_URL set → run against a deployed site (live smoke, G8). Otherwise build + preview locally. */
const PORT = Number(process.env.TEST_PORT ?? 4322); // 4321 is left free for manual preview
const baseURL = process.env.BASE_URL ?? `http://localhost:${PORT}`;
const live = Boolean(process.env.BASE_URL);

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  use: { baseURL, trace: 'retain-on-failure' },
  grep: live ? /@live/ : undefined,
  grepInvert: live ? undefined : /@live/,
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: live
    ? undefined
    : { command: `npx astro preview --port ${PORT} --ignore-lock`, url: baseURL, reuseExistingServer: false, timeout: 60_000 },
});
