import { defineConfig, devices } from '@playwright/test';
import { E2E_NOW } from './e2e/support/clock';

const PORT = Number(process.env.E2E_PORT ?? 3210);
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './e2e',
  outputDir: './e2e/.results',
  // One file name per screenshot, without the platform: there is one platform for baselines
  snapshotPathTemplate: '{testDir}/__screenshots__/{testFileName}/{arg}-{projectName}{ext}',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'e2e/.report' }]],
  expect: {
    toHaveScreenshot: {
      // Coarse on purpose: catch a broken layout, a missing section or lost styles, not a pixel shift
      maxDiffPixelRatio: 0.01,
      threshold: 0.3,
      animations: 'disabled',
      caret: 'hide',
      scale: 'css',
    },
  },
  use: {
    baseURL,
    locale: 'pl-PL',
    timezoneId: 'Europe/Warsaw',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'e2e',
      testDir: './e2e/flows',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'visual-desktop',
      testDir: './e2e/visual',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'visual-mobile',
      testDir: './e2e/visual',
      use: { ...devices['Pixel 7'] },
    },
  ],
  webServer: {
    // A production build on MSW in its own folder; the server's clock starts at E2E_NOW
    command: process.env.E2E_SKIP_BUILD ? `pnpm exec next start -p ${PORT}` : `pnpm build && pnpm exec next start -p ${PORT}`,
    url: `${baseURL}/dla-szkol/miesiac`,
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
    stdout: 'ignore',
    stderr: 'pipe',
    env: {
      NEXT_DIST_DIR: '.next-e2e',
      API_MOCKING: 'enabled',
      EVENTS_API_URL: 'http://api.events.local',
      // GA on, so the consent bar and its analytics can be tested; the tag itself never loads offline
      GA_MEASUREMENT_ID: 'G-E2ETEST',
      E2E_NOW,
      NODE_OPTIONS: '--import ./e2e/support/freeze-time.mjs',
      // As on Vercel and in CI; a Mac in Warsaw would hide time zone bugs
      TZ: 'UTC',
    },
  },
});
