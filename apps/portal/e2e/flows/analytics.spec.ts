import { expect, test } from '../support/test';
import { MONTH_URL } from '../support/clock';

test.use({ consent: 'unknown' });

const isGoogle = (url: string) => /googletagmanager\.com|google-analytics\.com/.test(url);

type GaCall = [string, string, Record<string, unknown>?];

test.describe('Analityka GA4', () => {
  test('bez zgody nic nie idzie do Google, po zgodzie jest odsłona, a klik w pasek wysyła Wydarzenie ze ścieżką', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (request) => {
      if (isGoogle(request.url())) requests.push(request.url());
    });

    await page.goto(MONTH_URL);
    const bar = page.getByRole('complementary', { name: 'Statystyki odwiedzin.' });
    await expect(bar).toBeVisible();
    expect(requests).toEqual([]);

    await bar.getByRole('button', { name: 'Zgadzam się' }).click();
    await expect.poll(() => requests.some((url) => url.includes('gtag/js?id=G-E2ETEST'))).toBe(true);

    const calls = () => page.evaluate(() => ((window as unknown as { dataLayer?: unknown[] }).dataLayer ?? []).map((args) => Array.from(args as ArrayLike<unknown>)) as GaCall[]);
    await expect.poll(async () => (await calls()).some(([command, name]) => command === 'event' && name === 'page_view')).toBe(true);

    await page.locator('[data-day] button[id]').first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    const opened = (await calls()).find(([command, name]) => command === 'event' && name === 'event_details_open');
    expect(opened?.[2]).toMatchObject({ source: 'bar', journey_step: 1, entry_point: 'bar', event_slug: expect.any(String), event_title: expect.any(String) });
  });
});
