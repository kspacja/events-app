import type { Page } from '@playwright/test';
import { MONTH_URL } from '../support/clock';
import { expect, test } from '../support/test';

/** A day cell of the month grid, found by its heading ("czwartek, 19 listopada"). */
function dayCell(page: Page, day: string) {
  const calendar = page.getByRole('region', { name: 'Kalendarz miesiąca' });
  return calendar.getByRole('listitem').filter({ has: page.getByRole('heading', { name: day, level: 3 }) });
}

test.describe('Miesiąc dla szkół', () => {
  test('bez Miejscowości w adresie zgaduje ją i prosi o potwierdzenie', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL(/\/2026-11\?miejscowosc=0986283&zasieg=25$/);
    await expect(page.getByRole('heading', { name: 'listopad 2026', level: 2 })).toBeVisible();
    const guess = page.getByRole('status').filter({ hasText: 'Pokazujemy okolice: Wrocław' });
    await expect(guess).toBeVisible();

    await guess.getByRole('button', { name: 'Zgadza się' }).click();
    await expect(guess).toBeHidden();

    // The choice is remembered: the next visit starts in the same place without asking
    await page.goto('/');
    await expect(page).toHaveURL(/miejscowosc=0986283&zasieg=25/);
    await expect(page.getByText('Pokazujemy okolice: Wrocław')).toBeHidden();
  });

  test('strona główna to prawdziwe przekierowanie na bieżący miesiąc z Miejscowością', async ({ page }) => {
    const response = await page.request.get('/', { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toMatch(/\/2026-11\?miejscowosc=0986283&zasieg=25$/);
  });

  test('stare adresy /dla-szkol prowadzą do miesiąca na stronie głównej, z parametrami', async ({ page }) => {
    await page.goto('/dla-szkol/miesiac/2026-12?miejscowosc=0986283&zasieg=25&wiek=1-3');
    await expect(page).toHaveURL(/\/2026-12\?miejscowosc=0986283&zasieg=25&wiek=1-3$/);

    for (const old of ['/dla-szkol', '/dla-szkol/miesiac', '/dla-szkol/2026-11-16']) {
      await page.goto(old);
      await expect(page).toHaveURL(/\/2026-11\?/);
    }
  });

  test('pokazuje dzisiejszy dzień i liczbę wydarzeń, przełącza miesiące', async ({ page }) => {
    await page.goto(MONTH_URL);

    await expect(page.getByText('63 wydarzenia')).toBeVisible();
    const today = dayCell(page, 'środa, 18 listopada dziś');
    await expect(today).toHaveAttribute('aria-current', 'date');
    await expect(today.getByRole('button', { name: '09:00 Lekcja muzealna: sztuka średniowiecza' })).toBeVisible();

    await page.getByRole('link', { name: 'Następny miesiąc' }).first().click();
    await expect(page).toHaveURL(/\/2026-12\?/);
    await expect(page.getByRole('heading', { name: 'grudzień 2026', level: 2 })).toBeVisible();

    await page.getByRole('link', { name: 'Poprzedni miesiąc' }).first().click();
    await expect(page.getByRole('heading', { name: 'listopad 2026', level: 2 })).toBeVisible();
  });

  test('filtr grupy wiekowej zawęża kalendarz i trafia do adresu', async ({ page }) => {
    await page.goto(MONTH_URL);
    const filters = page.getByRole('region', { name: 'Filtry' });
    const grades = filters.getByRole('button', { name: 'Klasy 1–3' });

    await grades.click();
    await expect(page).toHaveURL(/wiek=1-3/);
    await expect(grades).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('33 wydarzenia')).toBeVisible();
    // Kindergarten-only theatre drops out of the month
    await expect(page.getByRole('button', { name: '09:30 Teatrzyk dla przedszkolaków' })).toHaveCount(0);

    await grades.click();
    await expect(page).not.toHaveURL(/wiek=/);
    await expect(page.getByText('63 wydarzenia')).toBeVisible();
  });

  test('więcej filtrów: przedmiot zawęża kalendarz', async ({ page }) => {
    await page.goto(MONTH_URL);

    await page.getByRole('button', { name: 'Więcej filtrów' }).click();
    const advanced = page.getByRole('region', { name: 'Więcej filtrów' });
    await expect(advanced).toBeVisible();
    await advanced.getByRole('button', { name: 'matematyka' }).click();

    await expect(advanced.getByRole('button', { name: 'matematyka' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('63 wydarzenia')).toBeHidden();
  });

  test('okno wydarzenia otwiera się z kalendarza i zamyka', async ({ page }) => {
    await page.goto(MONTH_URL);

    await dayCell(page, 'środa, 18 listopada dziś')
      .getByRole('button', { name: '09:00 Lekcja muzealna: sztuka średniowiecza' })
      .click();

    const details = page.getByRole('dialog', { name: 'Lekcja muzealna: sztuka średniowiecza' });
    await expect(details).toBeVisible();
    await expect(page).toHaveURL(/wydarzenie=wro-school-museum-2026-11-18/);
    await expect(details.getByText('Środa, 18 listopada')).toBeVisible();
    await expect(details.getByRole('link', { name: 'Muzeum Sztuki Dawnej' })).toBeVisible();
    await expect(details.getByRole('link', { name: 'Dowiedz się więcej' })).toBeVisible();

    await details.getByRole('button', { name: 'Zamknij' }).click();
    await expect(details).toBeHidden();
    await expect(page).not.toHaveURL(/wydarzenie=/);
  });

  test('szuflada dnia pokazuje wszystkie wydarzenia dnia', async ({ page }) => {
    await page.goto(MONTH_URL);

    await dayCell(page, 'czwartek, 19 listopada').getByRole('button', { name: 'pokaż dzień' }).click();

    const drawer = page.getByRole('dialog', { name: 'Czwartek, 19 listopada' });
    await expect(drawer).toBeVisible();
    // The cell fits four and "+2 więcej"; the drawer lists all six around Wrocław
    await expect(drawer.getByRole('article')).toHaveCount(6);

    await drawer.getByRole('button', { name: 'Zamknij dzień' }).click();
    await expect(drawer).toBeHidden();
  });

  test('mapa otwiera się w oknie i zamyka', async ({ page }) => {
    await page.goto(MONTH_URL);

    await page.getByRole('button', { name: 'Pokaż mapę' }).first().click();
    const map = page.getByRole('dialog', { name: 'Mapa wydarzeń' });
    await expect(map).toBeVisible();

    await map.getByRole('button', { name: 'Zamknij mapę' }).click();
    await expect(map).toBeHidden();
  });

  test('zmiana Miejscowości przenosi kalendarz w inne miejsce', async ({ page }) => {
    await page.goto(MONTH_URL);

    await page.getByRole('button', { name: 'Wrocław do 25 km' }).click();
    const picker = page.getByRole('dialog', { name: 'Wybierz miejscowość' });
    await picker.getByRole('combobox').fill('Kraków');
    await picker.getByRole('option', { name: /Kraków/ }).first().click();

    await expect(page).not.toHaveURL(/miejscowosc=0986283/);
    await expect(page.getByRole('button', { name: /^Kraków/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Lekcja historii na Kazimierzu/ }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /Lekcja muzealna: sztuka średniowiecza/ })).toHaveCount(0);
  });
});
