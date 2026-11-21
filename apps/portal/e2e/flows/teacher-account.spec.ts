import type { Page } from '@playwright/test';
import { expect, test } from '../support/test';

const EVENT_URL = '/wydarzenie/wro-school-museum?termin=wro-school-museum-2026-11-18';
const EVENT_TITLE = 'Lekcja muzealna: sztuka średniowiecza';

/** Fills the registration form and follows the demo e-mail link, until the link has signed in and moved on. */
async function register(page: Page, name = 'Anna Nowak', email = 'anna@szkola.example.pl') {
  await page.getByLabel('Imię i nazwisko').fill(name);
  await page.getByLabel('E-mail').fill(email);
  await page.getByRole('button', { name: 'Załóż konto' }).click();
  await expect(page.getByRole('heading', { name: 'Sprawdź skrzynkę', level: 1 })).toBeVisible();
  await page.getByRole('link', { name: 'Otwórz link z e-maila' }).click();
  await expect(page.getByRole('link', { name: 'Moje konto' })).toBeVisible();
}

test.describe('Konto nauczyciela', () => {
  test('rejestracja i logowanie linkiem prowadzą na konto; wylogowanie i ponowne logowanie', async ({ page }) => {
    await page.goto('/rejestracja');
    await page.getByRole('button', { name: 'Załóż konto' }).click();
    await expect(page.getByText('Podaj imię i nazwisko.')).toBeVisible();

    await register(page);
    await expect(page).toHaveURL(/\/konto$/);
    await expect(page.getByRole('heading', { name: 'Dzień dobry, Anna Nowak', level: 1 })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Zapisane' })).toContainText('Nie masz jeszcze zapisanych wydarzeń');

    await page.getByRole('button', { name: 'Wyloguj się' }).click();
    await expect(page).toHaveURL(/\/dla-szkol\/miesiac/);

    // Signing in from the calendar comes back to it
    await page.getByRole('link', { name: 'Zaloguj się' }).click();
    await page.getByLabel('E-mail').fill('ANNA@szkola.example.pl');
    await page.getByRole('button', { name: 'Wyślij link do logowania' }).click();
    await page.getByRole('link', { name: 'Otwórz link z e-maila' }).click();
    await expect(page).toHaveURL(/\/dla-szkol\/miesiac/);
    await expect(page.getByRole('link', { name: 'Moje konto' })).toBeVisible();
  });

  test('nieznany adres nie dostaje linku, a zużyty link już nie działa', async ({ page }) => {
    await page.goto('/logowanie');
    await page.getByLabel('E-mail').fill('nikt@szkola.example.pl');
    await page.getByRole('button', { name: 'Wyślij link do logowania' }).click();
    await expect(page.getByText('Nie ma konta z tym adresem, więc nic nie wysłaliśmy.')).toBeVisible();

    await page.goto('/logowanie/link?token=zuzyty');
    await expect(page.getByRole('heading', { name: 'Ten link już nie działa', level: 1 })).toBeVisible();
  });

  test('zapisanie wydarzenia bez konta prowadzi przez rejestrację z powrotem na stronę wydarzenia', async ({ page }) => {
    await page.goto(EVENT_URL);
    await page.getByRole('button', { name: 'Dodaj do zapisanych' }).click();

    await expect(page).toHaveURL(/\/logowanie\?powrot=/);
    await page.getByRole('link', { name: 'Załóż konto' }).click();
    await register(page);

    await expect(page.getByRole('heading', { name: EVENT_TITLE, level: 1 })).toBeVisible();
    const save = page.getByRole('button', { name: 'Dodaj do zapisanych' });
    await save.click();
    await expect(page.getByRole('button', { name: 'Zapisane' })).toHaveAttribute('aria-pressed', 'true');

    await page.getByRole('link', { name: 'Moje konto' }).click();
    await expect(page.getByRole('region', { name: 'Zapisane' }).getByText(EVENT_TITLE)).toBeVisible();
  });

  test('wiadomość do Organizatora zakłada rozmowę, a jego odpowiedź trafia do powiadomień', async ({ page }) => {
    await page.goto('/rejestracja');
    await register(page);
    await page.goto(EVENT_URL);

    await page.getByRole('button', { name: 'Skontaktuj się' }).click();
    const dialog = page.getByRole('dialog', { name: 'Wiadomość do: Muzeum Sztuki Dawnej' });
    await expect(dialog).toContainText(EVENT_TITLE);
    await dialog.getByRole('button', { name: 'Wyślij' }).click();
    await expect(dialog.getByText('Napisz wiadomość.')).toBeVisible();
    await dialog.getByLabel('Wiadomość').fill('Czy są wolne miejsca dla 25 uczniów?');
    await dialog.getByRole('button', { name: 'Wyślij' }).click();

    await expect(page).toHaveURL(/\/konto\/wiadomosci\//);
    await expect(page.getByRole('heading', { name: 'Rozmowa z: Muzeum Sztuki Dawnej', level: 1 })).toBeVisible();
    const messages = page.getByRole('list', { name: 'Wiadomości' });
    await expect(messages.getByRole('listitem')).toHaveCount(2);
    await expect(messages).toContainText('Czy są wolne miejsca dla 25 uczniów?');
    await expect(messages).toContainText('Dzień dobry, dziękujemy za wiadomość');

    await page.getByLabel('Twoja odpowiedź').fill('Dziękuję!');
    await page.getByRole('button', { name: 'Odpowiedz' }).click();
    await expect(messages.getByRole('listitem')).toHaveCount(4);

    await page.getByRole('link', { name: 'Wróć do konta' }).click();
    await expect(page.getByRole('region', { name: 'Powiadomienia' })).toContainText('Muzeum Sztuki Dawnej odpowiada');
    await expect(page.getByRole('region', { name: 'Wiadomości od organizatorów' })).toContainText(EVENT_TITLE);
  });

  test('profil: adres szkoły i linie zmieniają trasę i wyróżniają linie; konto da się usunąć', async ({ page }) => {
    await page.goto('/rejestracja');
    await register(page);

    await page.getByRole('link', { name: 'Edytuj profil' }).click();
    await page.getByLabel('Ulica i numer szkoły').fill('ul. Szkolna 5');
    await page.getByLabel('Miejscowość szkoły').fill('Wrocław');
    await page.getByRole('option', { name: /^Wrocław/ }).first().click();
    await page.getByLabel('Tramwaje i autobusy').fill('10, 8');
    await page.getByRole('button', { name: 'Zapisz zmiany' }).click();
    await expect(page.getByText('Zapisano zmiany.')).toBeVisible();

    await page.goto(EVENT_URL);
    const location = page.getByRole('region', { name: 'Lokalizacja' });
    await expect(location.getByRole('link', { name: /Wyznacz trasę ze szkoły/ })).toHaveAttribute('href', /origin=ul\.\+Szkolna\+5%2C\+Wroc%C5%82aw/);
    await expect(location.getByText('Dojedziesz swoją linią: 10.')).toBeVisible();

    await page.getByRole('link', { name: 'Moje konto' }).click();
    await page.getByRole('link', { name: 'Edytuj profil' }).click();
    await page.getByRole('button', { name: 'Usuń konto' }).click();
    await page.getByRole('dialog', { name: 'Usuń konto?' }).getByRole('button', { name: 'Tak, usuń konto' }).click();

    await expect(page).toHaveURL(/\/dla-szkol\/miesiac/);
    await expect(page.getByRole('link', { name: 'Zaloguj się' })).toBeVisible();
    await page.goto('/logowanie');
    await page.getByLabel('E-mail').fill('anna@szkola.example.pl');
    await page.getByRole('button', { name: 'Wyślij link do logowania' }).click();
    await expect(page.getByText('Nie ma konta z tym adresem, więc nic nie wysłaliśmy.')).toBeVisible();
  });
});
