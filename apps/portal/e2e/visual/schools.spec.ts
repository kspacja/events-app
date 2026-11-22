import type { Page } from '@playwright/test';
import { MONTH_URL } from '../support/clock';
import { expect, test } from '../support/test';

// Baselines are Linux screenshots; on macOS run them through Docker (`pnpm test:visual`), see "Testy e2e i regresja wizualna" in README.md
test.skip(
  process.platform !== 'linux' && !process.env.PW_TEST_CONNECT_WS_ENDPOINT,
  'Visual baselines are rendered on Linux; run `pnpm test:visual`, which uses the Playwright Docker image',
);

/**
 * The whole settled page: fonts loaded, no requests in flight. Maps are masked: their tiles come from the internet.
 * Open dialogs and drawers are fixed to the screen, so with them only the screen is taken.
 */
async function snapshot(page: Page, name: string, { fullPage = true } = {}) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot(`${name}.png`, {
    fullPage,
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
    await snapshot(page, 'month-event-dialog', { fullPage: false });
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
    await snapshot(page, 'month-day-drawer', { fullPage: false });
  });

  test('miesiąc z rozwiniętymi filtrami', async ({ page }) => {
    await page.goto(MONTH_URL);
    // "Więcej filtrów" on the desktop dock, "Filtry" on phones
    await page.getByRole('button', { name: /^(Więcej filtrów|Filtry)$/ }).filter({ visible: true }).click();
    await expect(page.getByRole('button', { name: 'matematyka' })).toBeVisible();
    await snapshot(page, 'month-more-filters', { fullPage: false });
  });

  test('wyszukiwarka z podpowiedziami', async ({ page }) => {
    await page.goto(MONTH_URL);
    await page.getByRole('button', { name: 'Szukaj wydarzeń, organizatorów, miejsc' }).click();
    const search = page.getByRole('dialog', { name: 'Wyszukiwarka' });
    await search.getByRole('combobox').fill('muzeum');
    await expect(search.getByRole('option', { name: /Muzeum Narodowe/ })).toBeVisible();
    await snapshot(page, 'search-suggestions', { fullPage: false });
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

  test('strona 404 pod nieznanym adresem w korzeniu', async ({ page }) => {
    await page.goto('/nie-ma-takiej-strony');
    await expect(page.getByRole('heading', { name: 'Nie ma takiej strony', level: 1 })).toBeVisible();
    await snapshot(page, 'not-found-root');
  });

  test('strona 404', async ({ page }) => {
    await page.goto('/wydarzenie/nie-ma-takiego');
    await expect(page.getByRole('heading', { name: 'Nie ma takiej strony', level: 1 })).toBeVisible();
    await snapshot(page, 'not-found');
  });
});

test.describe('Konto nauczyciela — wygląd', () => {
  const EVENT_URL = '/wydarzenie/wro-school-museum?termin=wro-school-museum-2026-11-18';

  /** Registers in the dialog through the demo e-mail link, saves the event and writes to its organizer, so the account has content. */
  async function teacherWithContent(page: Page) {
    await page.goto(MONTH_URL);
    await page.getByRole('button', { name: 'Zaloguj się' }).click();
    await page.getByRole('dialog', { name: 'Zaloguj się' }).getByRole('button', { name: 'Załóż konto' }).click();
    const register = page.getByRole('dialog', { name: 'Załóż konto' });
    await register.getByLabel('Nazwa').fill('Szkoła Podstawowa nr 5');
    await register.getByLabel('E-mail').fill('sp5@szkola.example.pl');
    await register.getByRole('button', { name: 'Załóż konto' }).click();
    await page.getByRole('link', { name: 'Otwórz link z e-maila' }).click();
    await expect(page.getByRole('heading', { name: 'Szkoła Podstawowa nr 5', level: 1 })).toBeVisible();
    await page.goto(EVENT_URL);
    await page.getByRole('button', { name: 'Dodaj do zapisanych' }).click();
    await page.getByRole('button', { name: 'Skontaktuj się' }).click();
    await page.getByRole('textbox', { name: 'Wiadomość' }).fill('Czy są wolne miejsca dla 25 uczniów?');
    await page.getByRole('button', { name: 'Wyślij' }).click();
    await expect(page.getByRole('heading', { name: 'Wiadomości: Muzeum Sztuki Dawnej', level: 1 })).toBeVisible();
  }

  test('okno logowania', async ({ page }) => {
    await page.goto(MONTH_URL);
    await page.getByRole('button', { name: 'Zaloguj się' }).click();
    await expect(page.getByRole('dialog', { name: 'Zaloguj się' })).toBeVisible();
    await snapshot(page, 'sign-in-dialog', { fullPage: false });
  });

  test('okno rejestracji', async ({ page }) => {
    await page.goto(MONTH_URL);
    await page.getByRole('button', { name: 'Zaloguj się' }).click();
    await page.getByRole('dialog', { name: 'Zaloguj się' }).getByRole('button', { name: 'Załóż konto' }).click();
    await expect(page.getByRole('dialog', { name: 'Załóż konto' })).toBeVisible();
    await snapshot(page, 'register-dialog', { fullPage: false });
  });

  test('rozmowa z Organizatorem', async ({ page }) => {
    await teacherWithContent(page);
    await snapshot(page, 'conversation');
  });

  test('konto', async ({ page }) => {
    await teacherWithContent(page);
    await page.getByRole('link', { name: 'Wróć do konta' }).click();
    await expect(page.getByRole('region', { name: 'Zapisane' }).getByText('Lekcja muzealna: sztuka średniowiecza')).toBeVisible();
    await snapshot(page, 'account');
  });

  test('okno powiadomień', async ({ page }) => {
    await teacherWithContent(page);
    await page.getByRole('link', { name: 'Wróć do konta' }).click();
    // The saved events load after the page; the backdrop must show them settled
    await expect(page.getByRole('region', { name: 'Zapisane' }).getByText('Lekcja muzealna: sztuka średniowiecza')).toBeVisible();
    await page.getByRole('button', { name: 'Powiadomienia' }).click();
    await expect(page.getByRole('dialog', { name: 'Powiadomienia' })).toBeVisible();
    await snapshot(page, 'notifications-dialog', { fullPage: false });
  });

  test('strona wydarzenia po zalogowaniu, z adresem i liniami w profilu', async ({ page }) => {
    await teacherWithContent(page);
    await page.goto('/konto/profil');
    const place = page.getByRole('form', { name: 'Adres i dojazd (opcjonalnie)' });
    await place.getByLabel('Ulica i numer').fill('ul. Szkolna 5');
    await place.getByLabel('Miejscowość').fill('Wrocław');
    await page.getByRole('option', { name: /^Wrocław/ }).first().click();
    await place.getByLabel('Tramwaje i autobusy').fill('10, 8');
    await place.getByRole('button', { name: 'Zapisz zmiany' }).click();
    await expect(place.getByText('Zapisano zmiany.')).toBeVisible();
    await page.goto(EVENT_URL);
    await expect(page.getByRole('link', { name: /Wyznacz trasę z Twojego adresu/ })).toBeVisible();
    await snapshot(page, 'event-page-signed-in');
  });

  test('edycja profilu', async ({ page }) => {
    await teacherWithContent(page);
    await page.goto('/konto/profil');
    await expect(page.getByRole('heading', { name: 'Edytuj profil', level: 1 })).toBeVisible();
    await snapshot(page, 'profile');
  });
});
