import { MONTH_URL } from '../support/clock';
import { expect, test } from '../support/test';

const EVENT_URL = '/wydarzenie/wro-school-museum?termin=wro-school-museum-2026-11-18';

test.describe('Strona wydarzenia i Organizatora', () => {
  test('„Dowiedz się więcej” w oknie wydarzenia prowadzi na stronę wydarzenia', async ({ page }) => {
    await page.goto(`${MONTH_URL}&wydarzenie=wro-school-museum-2026-11-18`);

    const details = page.getByRole('dialog', { name: 'Lekcja muzealna: sztuka średniowiecza' });
    await details.getByRole('link', { name: 'Dowiedz się więcej' }).click();

    await expect(page).toHaveURL(new RegExp(EVENT_URL.replace('?', '\\?')));
    await expect(page.getByRole('heading', { name: 'Lekcja muzealna: sztuka średniowiecza', level: 1 })).toBeVisible();
  });

  test('strona wydarzenia: termin, kontakt, lokalizacja, opis, FAQ i podobne', async ({ page }) => {
    await page.goto(EVENT_URL);

    const dates = page.getByRole('region', { name: 'Dostępne terminy' });
    await expect(dates.getByText('Środa, 18 listopada 2026')).toBeVisible();
    await expect(dates.getByText('09:00–10:00')).toBeVisible();
    await expect(dates.getByRole('link', { name: 'a.kowalska@muzeum-sztuki.example.pl' })).toHaveAttribute(
      'href',
      'mailto:a.kowalska@muzeum-sztuki.example.pl',
    );

    const location = page.getByRole('region', { name: 'Lokalizacja' });
    await expect(location.getByText('pl. Powstańców Warszawy 5')).toBeVisible();
    await expect(location.getByRole('link', { name: /Wyznacz trasę w Google Maps/ })).toHaveAttribute(
      'href',
      /google\.com\/maps\/dir\/.*destination=51\.11%2C17\.048/,
    );

    await expect(page.getByRole('region', { name: 'O wydarzeniu' })).toContainText('sztuki średniowiecznej');

    const faq = page.getByText('Najczęstsze pytania');
    await faq.click();
    await expect(page.locator('details', { has: faq })).toHaveAttribute('open', '');

    await expect(page.getByRole('region', { name: 'Podobne wydarzenia' }).getByRole('article').first()).toBeVisible();
  });

  test('ścieżka prowadzi do Organizatora, a stamtąd z powrotem do kalendarza', async ({ page }) => {
    await page.goto(EVENT_URL);

    await page.getByRole('navigation', { name: 'Ścieżka' }).getByRole('link', { name: 'Muzeum Sztuki Dawnej' }).click();

    await expect(page).toHaveURL(/\/organizator\/muzeum-sztuki-dawnej$/);
    await expect(page.getByRole('heading', { name: 'Muzeum Sztuki Dawnej', level: 1 })).toBeVisible();
    await expect(page.getByText('8 wydarzeń')).toBeVisible();
    const upcoming = page.getByRole('region', { name: 'Najbliższe wydarzenia' });
    await expect(upcoming.getByRole('region', { name: 'Listopad 2026' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'O organizatorze' })).toContainText('Lekcje muzealne');

    const back = page.getByRole('link', { name: 'Wróć do kalendarza' });
    await expect(back).toHaveAttribute('href', '/');
    await back.click();
    await expect(page).toHaveURL(/\/2026-11\?/);
    await expect(page.getByRole('region', { name: 'Kalendarz miesiąca' })).toBeVisible();
  });

  // The page streams behind loading.tsx, so the status is already 200 when notFound() runs; we check what is shown
  test('nieznane wydarzenie, Organizator i adres pokazują polską stronę 404', async ({ page }) => {
    for (const path of ['/wydarzenie/nie-ma-takiego', '/organizator/nie-ma-takiego', '/nie-ma-takiej-strony']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { name: 'Nie ma takiej strony', level: 1 })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Szukaj wydarzeń, organizatorów, miejsc' })).toBeVisible();
    }

    await page.getByRole('link', { name: 'Wróć do kalendarza' }).click();
    await expect(page.getByRole('region', { name: 'Kalendarz miesiąca' })).toBeVisible();
  });
});
