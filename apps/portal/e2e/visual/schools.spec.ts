import type { Page } from '@playwright/test';
import { MONTH_URL } from '../support/clock';
import { expect, test } from '../support/test';

// Baselines are Linux screenshots; on macOS run them through Docker (`pnpm test:visual`), see "Testy e2e i regresja wizualna" in README.md
test.skip(
  process.platform !== 'linux' && !process.env.PW_TEST_CONNECT_WS_ENDPOINT,
  'Visual baselines are rendered on Linux; run `pnpm test:visual`, which uses the Playwright Docker image',
);

/**
 * The first screen of a settled page: fonts loaded, no requests in flight. Only the first screen, because that is
 * where a broken layout shows; whether sections lower down are there is checked by the e2e flows.
 * Maps are masked: their tiles come from the internet.
 */
async function snapshot(page: Page, name: string) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot(`${name}.png`, {
    mask: [page.locator('.maplibregl-map')],
  });
}

test.describe('Dla szkół — wygląd', () => {
  test('miesiąc', async ({ page }) => {
    await page.goto(MONTH_URL);
    await expect(page.getByRole('region', { name: 'Kalendarz miesiąca' })).toBeVisible();
    await snapshot(page, 'month');
  });

  test('miesiąc z oknem wydarzenia', async ({ page }) => {
    await page.goto(`${MONTH_URL}&wydarzenie=wro-school-museum-2026-11-18`);
    await expect(page.getByRole('dialog', { name: 'Lekcja muzealna: sztuka średniowiecza' })).toBeVisible();
    await snapshot(page, 'month-event-dialog');
  });

  test('miesiąc z szufladą dnia', async ({ page }) => {
    await page.goto(MONTH_URL);
    const calendar = page.getByRole('region', { name: 'Kalendarz miesiąca' });
    await calendar
      .getByRole('listitem')
      .filter({ has: page.getByRole('heading', { name: 'czwartek, 19 listopada', level: 3 }) })
      .getByRole('button', { name: 'pokaż dzień' })
      .click();
    await expect(page.getByRole('dialog', { name: 'Czwartek, 19 listopada' })).toBeVisible();
    await snapshot(page, 'month-day-drawer');
  });

  test('miesiąc z rozwiniętymi filtrami', async ({ page }) => {
    await page.goto(MONTH_URL);
    // "Więcej filtrów" on the desktop dock, "Filtry" on phones
    await page.getByRole('button', { name: /^(Więcej filtrów|Filtry)$/ }).filter({ visible: true }).click();
    await expect(page.getByRole('button', { name: 'matematyka' })).toBeVisible();
    await snapshot(page, 'month-more-filters');
  });

  test('wyszukiwarka z podpowiedziami', async ({ page }) => {
    await page.goto(MONTH_URL);
    await page.getByRole('button', { name: 'Szukaj wydarzeń, organizatorów, miejsc' }).click();
    const search = page.getByRole('dialog', { name: 'Wyszukiwarka' });
    await search.getByRole('combobox').fill('muzeum');
    await expect(search.getByRole('option', { name: /Muzeum Narodowe/ })).toBeVisible();
    await snapshot(page, 'search-suggestions');
  });

  test('wyniki wyszukiwania', async ({ page }) => {
    await page.goto('/szukaj?q=muzeum&miejscowosc=0986283&zasieg=25');
    await expect(page.getByRole('heading', { name: 'Wyniki dla „muzeum”' })).toBeVisible();
    await snapshot(page, 'search-results');
  });

  test('strona wydarzenia', async ({ page }) => {
    await page.goto('/wydarzenie/wro-school-museum?termin=wro-school-museum-2026-11-18');
    await expect(page.getByRole('heading', { name: 'Lekcja muzealna: sztuka średniowiecza', level: 1 })).toBeVisible();
    await snapshot(page, 'event-page');
  });

  test('strona Organizatora', async ({ page }) => {
    await page.goto('/organizator/muzeum-sztuki-dawnej');
    await expect(page.getByRole('heading', { name: 'Muzeum Sztuki Dawnej', level: 1 })).toBeVisible();
    await snapshot(page, 'organizer-page');
  });
});
