import type { Page } from '@playwright/test';
import { MONTH_URL } from '../support/clock';
import { expect, test } from '../support/test';

/** The trigger works once the page has hydrated, so click until the search opens. */
async function openSearch(page: Page) {
  const search = page.getByRole('dialog', { name: 'Wyszukiwarka' });
  await expect(async () => {
    await page.getByRole('button', { name: 'Szukaj wydarzeń, organizatorów, miejsc' }).click();
    await expect(search).toBeVisible({ timeout: 500 });
  }).toPass();
  return search;
}

test.describe('Wyszukiwarka', () => {
  test('podpowiada słowa kluczowe, Organizatorów i Miejsca; Enter pokazuje wyniki w okolicy', async ({ page }) => {
    await page.goto(MONTH_URL);

    const search = await openSearch(page);
    await search.getByRole('combobox', { name: 'Czego szukasz?' }).fill('muzeum');

    await expect(search.getByRole('option', { name: /Szukaj „muzeum”.*w Twojej okolicy/ })).toBeVisible();
    await expect(search.getByRole('option', { name: /Muzeum Sztuki Dawnej/ })).toBeVisible();
    await expect(search.getByRole('option', { name: /Muzeum Narodowe/ })).toBeVisible();

    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/szukaj\?q=muzeum&miejscowosc=0986283&zasieg=25/);
    await expect(page.getByRole('heading', { name: 'Wyniki dla „muzeum”', level: 1 })).toBeVisible();
    await expect(page.getByText('12 wydarzeń')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Listopad 2026' })).toBeVisible();
  });

  test('podpowiedź Organizatora prowadzi na jego stronę', async ({ page }) => {
    await page.goto(MONTH_URL);

    const search = page.getByRole('dialog', { name: 'Wyszukiwarka' });
    // The shortcut works once the page has hydrated, so press until it does
    await expect(async () => {
      await page.keyboard.press('/');
      await expect(search).toBeVisible({ timeout: 500 });
    }).toPass();
    await page.keyboard.type('muzeum sztuki');
    await search.getByRole('option', { name: /Muzeum Sztuki Dawnej/ }).click();

    await expect(page).toHaveURL(/\/organizator\/muzeum-sztuki-dawnej/);
    await expect(page.getByRole('heading', { name: 'Muzeum Sztuki Dawnej', level: 1 })).toBeVisible();
  });

  test('Esc zamyka wyszukiwarkę', async ({ page }) => {
    await page.goto(MONTH_URL);

    const search = await openSearch(page);
    await page.keyboard.press('Escape');
    await expect(search).toBeHidden();
  });
});
