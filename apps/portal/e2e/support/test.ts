import { test as base, expect, type Page } from '@playwright/test';
import { E2E_NOW } from './clock';

// Sample photos and map tiles come from the internet; a flat placeholder keeps runs offline and screenshots stable
const PLACEHOLDER_IMAGE =
  '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320"><rect width="100%" height="100%" fill="#c9d3c4"/></svg>';

async function stayOffline(page: Page, baseURL: string) {
  const ownOrigin = new URL(baseURL).origin;
  await page.route(
    (url) => url.origin !== ownOrigin,
    (route) =>
      route.request().resourceType() === 'image'
        ? route.fulfill({ contentType: 'image/svg+xml', body: PLACEHOLDER_IMAGE })
        : route.abort('blockedbyclient'),
  );
}

// The consent bar's answer in localStorage, as `features/analytics/consent.ts` keeps it
const CONSENT_KEY = 'events-app.session-recording';

type Fixtures = {
  /** Errors thrown in the page; every test ends by checking there were none. */
  pageErrors: Error[];
  /** Answered "no" by default, so the consent bar stays out of flows and screenshots; `unknown` shows it. */
  consent: 'denied' | 'unknown';
};

export const test = base.extend<Fixtures>({
  consent: ['denied', { option: true }],
  page: async ({ page, baseURL, consent }, use) => {
    await page.clock.install({ time: new Date(E2E_NOW) });
    await stayOffline(page, baseURL!);
    if (consent === 'denied') {
      await page.addInitScript(([key]) => window.localStorage.setItem(key, 'denied'), [CONSENT_KEY]);
    }
    await use(page);
  },
  pageErrors: [
    async ({ page }, use) => {
      const errors: Error[] = [];
      page.on('pageerror', (error) => errors.push(error));
      await use(errors);
      expect(errors, 'uncaught errors in the page').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
