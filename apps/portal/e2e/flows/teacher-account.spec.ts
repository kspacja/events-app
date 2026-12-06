import type { Page } from '@playwright/test';
import { MONTH_URL } from '../support/clock';
import { expect, test } from '../support/test';

const EVENT_URL = '/wydarzenie/wro-school-museum?termin=wro-school-museum-2026-11-18';
const EVENT_TITLE = 'Lekcja muzealna: sztuka średniowiecza';
const NAME = 'Szkoła Podstawowa nr 5';

/** In the open sign-in dialog: switches to registering, sends and follows the demo e-mail link to the account page. */
async function registerInDialog(page: Page, name = NAME, email = 'sp5@szkola.example.pl') {
  const dialog = page.getByRole('dialog', { name: 'Zaloguj się' });
  await dialog.getByRole('button', { name: 'Załóż konto' }).click();
  const register = page.getByRole('dialog', { name: 'Załóż konto' });
  await register.getByLabel('Nazwa').fill(name);
  await register.getByLabel('E-mail').fill(email);
  await register.getByRole('button', { name: 'Załóż konto' }).click();
  await page.getByRole('dialog', { name: 'Sprawdź skrzynkę' }).getByRole('link', { name: 'Otwórz link z e-maila' }).click();
  await expect(page).toHaveURL(/\/konto$/);
  await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
}

async function registerFromBar(page: Page) {
  await page.goto(MONTH_URL);
  await page.getByRole('button', { name: 'Zaloguj się' }).click();
  await registerInDialog(page);
}

test.describe('Konto nauczyciela', () => {
  test('rejestracja w oknie z paska prowadzi na konto z wejściem do kalendarza; wylogowanie i ponowne logowanie', async ({ page }) => {
    await page.goto(MONTH_URL);
    await page.getByRole('button', { name: 'Zaloguj się' }).click();
    await page.getByRole('dialog', { name: 'Zaloguj się' }).getByRole('button', { name: 'Załóż konto' }).click();
    const register = page.getByRole('dialog', { name: 'Załóż konto' });
    await register.getByRole('button', { name: 'Załóż konto' }).click();
    await expect(register.getByText('Podaj nazwę.')).toBeVisible();
    await register.getByRole('button', { name: 'Zaloguj się' }).click();
    await registerInDialog(page);

    await expect(page.getByRole('region', { name: 'Zapisane' })).toContainText('Nie masz jeszcze zapisanych wydarzeń');
    await page.getByRole('link', { name: 'Przejdź do kalendarza' }).click();
    await expect(page.getByRole('region', { name: 'Kalendarz miesiąca' })).toBeVisible();

    await page.getByRole('link', { name: new RegExp(NAME) }).click();
    await page.getByRole('button', { name: 'Wyloguj się' }).click();
    await expect(page).toHaveURL(/\/2026-11\?/);

    await page.getByRole('button', { name: 'Zaloguj się' }).click();
    const signIn = page.getByRole('dialog', { name: 'Zaloguj się' });
    await signIn.getByLabel('E-mail').fill('SP5@szkola.example.pl');
    await signIn.getByRole('button', { name: 'Wyślij link do logowania' }).click();
    await page.getByRole('link', { name: 'Otwórz link z e-maila' }).click();
    await expect(page).toHaveURL(/\/konto$/);
  });

  test('nieznany adres zakłada konto przyciskiem demo, zużyty link już nie działa, a konto bez sesji prowadzi do logowania', async ({ page }) => {
    await page.goto(MONTH_URL);
    await page.getByRole('button', { name: 'Zaloguj się' }).click();
    const dialog = page.getByRole('dialog', { name: 'Zaloguj się' });
    await dialog.getByLabel('E-mail').fill('nikt@szkola.example.pl');
    await dialog.getByRole('button', { name: 'Wyślij link do logowania' }).click();
    await expect(page.getByText('Nie ma konta z tym adresem. Na wersji demo założymy je po kliknięciu.')).toBeVisible();
    await page.getByRole('button', { name: 'Otwórz link z e-maila' }).click();
    await expect(page).toHaveURL(/\/konto$/);
    await expect(page.getByRole('heading', { name: 'nikt', level: 1 })).toBeVisible();
    await page.getByRole('button', { name: 'Wyloguj się' }).click();

    await page.goto('/logowanie/link?token=zuzyty');
    await expect(page.getByRole('heading', { name: 'Ten link już nie działa', level: 1 })).toBeVisible();

    await page.goto('/konto');
    await expect(page).toHaveURL(/\/logowanie$/);
    await expect(page.getByRole('heading', { name: 'Zaloguj się', level: 1 })).toBeVisible();
  });

  test('pierwsze okno logowania wpuszcza od razu na konto demo, także drugi raz na to samo konto', async ({ page }) => {
    await page.goto(MONTH_URL);
    await page.getByRole('button', { name: 'Zaloguj się' }).click();
    await page.getByRole('dialog', { name: 'Zaloguj się' }).getByRole('button', { name: 'Wejdź na konto demo' }).click();
    await expect(page).toHaveURL(/\/konto$/);
    await expect(page.getByRole('heading', { name: 'Nauczyciel demo', level: 1 })).toBeVisible();
    await page.getByRole('button', { name: 'Wyloguj się' }).click();

    await page.goto('/logowanie');
    await page.getByRole('button', { name: 'Wejdź na konto demo' }).click();
    await expect(page.getByRole('heading', { name: 'Nauczyciel demo', level: 1 })).toBeVisible();
  });

  test('zapisanie wydarzenia bez konta otwiera okno logowania; po zalogowaniu wydarzenie można zapisać', async ({ page }) => {
    await page.goto(EVENT_URL);
    await page.getByRole('button', { name: 'Dodaj do zapisanych' }).click();
    await expect(page.getByRole('dialog', { name: 'Zaloguj się' })).toBeVisible();
    await registerInDialog(page);

    await page.goto(EVENT_URL);
    await page.getByRole('button', { name: 'Dodaj do zapisanych' }).click();
    await expect(page.getByRole('button', { name: 'Zapisane' })).toHaveAttribute('aria-pressed', 'true');

    await page.getByRole('link', { name: new RegExp(NAME) }).click();
    await expect(page.getByRole('region', { name: 'Zapisane' }).getByText(EVENT_TITLE)).toBeVisible();
  });

  test('okno wydarzenia w miesiącu ma „Dodaj do zapisanych” w stopce', async ({ page }) => {
    const details = () => page.getByRole('dialog', { name: EVENT_TITLE });
    await page.goto(`${MONTH_URL}&wydarzenie=wro-school-museum-2026-11-18`);
    await details().getByRole('button', { name: 'Dodaj do zapisanych' }).click();
    await expect(page.getByRole('dialog', { name: 'Zaloguj się' })).toBeVisible();
    await registerInDialog(page);

    await page.goto(`${MONTH_URL}&wydarzenie=wro-school-museum-2026-11-18`);
    await details().getByRole('button', { name: 'Dodaj do zapisanych' }).click();
    await expect(details().getByRole('button', { name: 'Zapisane' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('wiadomość do Organizatora zakłada rozmowę, a jego odpowiedź trafia do powiadomień pod dzwonkiem', async ({ page }) => {
    await registerFromBar(page);
    await page.goto(EVENT_URL);

    await page.getByRole('button', { name: 'Skontaktuj się' }).click();
    const dialog = page.getByRole('dialog', { name: 'Wiadomość do: Muzeum Sztuki Dawnej' });
    await expect(dialog).toContainText(EVENT_TITLE);
    await dialog.getByRole('button', { name: 'Wyślij' }).click();
    await expect(dialog.getByText('Napisz wiadomość.')).toBeVisible();
    await dialog.getByLabel('Wiadomość').fill('Czy są wolne miejsca dla 25 uczniów?');
    await dialog.getByRole('button', { name: 'Wyślij' }).click();

    await expect(page).toHaveURL(/\/konto\/wiadomosci\//);
    await expect(page.getByRole('heading', { name: 'Wiadomości: Muzeum Sztuki Dawnej', level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: new RegExp(EVENT_TITLE) })).toHaveAttribute('href', EVENT_URL);
    const messages = page.getByRole('list', { name: 'Wiadomości' });
    await expect(messages.getByRole('listitem')).toHaveCount(2);
    await expect(messages).toContainText('Dzień dobry, dziękujemy za wiadomość');

    await page.getByLabel('Twoja odpowiedź').fill('Dziękuję!');
    await page.getByRole('button', { name: 'Odpowiedz' }).click();
    await expect(messages.getByRole('listitem')).toHaveCount(4);

    await page.getByRole('button', { name: 'Powiadomienia' }).click();
    await expect(page.getByRole('dialog', { name: 'Powiadomienia' })).toContainText('Muzeum Sztuki Dawnej odpowiada');

    await page.goto('/konto');
    await expect(page.getByRole('region', { name: 'Wiadomości od organizatorów' })).toContainText(EVENT_TITLE);
  });

  test('profil: adres i linie zmieniają trasę i wyróżniają linie; konto da się usunąć', async ({ page }) => {
    await registerFromBar(page);

    await page.getByRole('link', { name: 'Edytuj profil' }).click();
    const place = page.getByRole('form', { name: 'Adres i dojazd (opcjonalnie)' });
    await place.getByLabel('Ulica i numer').fill('ul. Szkolna 5');
    await place.getByLabel('Miejscowość').fill('Wrocław');
    await page.getByRole('option', { name: /^Wrocław/ }).first().click();
    await place.getByLabel('Tramwaje i autobusy').fill('10, 8');
    await place.getByRole('button', { name: 'Zapisz zmiany' }).click();
    await expect(place.getByText('Zapisano zmiany.')).toBeVisible();

    await page.goto(EVENT_URL);
    const location = page.getByRole('region', { name: 'Lokalizacja' });
    await expect(location.getByRole('link', { name: /Wyznacz trasę z Twojego adresu/ })).toHaveAttribute('href', /origin=ul\.\+Szkolna\+5%2C\+Wroc%C5%82aw/);
    await expect(location.getByText('Dojedziesz swoją linią: 10.')).toBeVisible();

    await page.goto(`${MONTH_URL}&wydarzenie=wro-school-museum-2026-11-18`);
    await expect(page.getByRole('dialog', { name: EVENT_TITLE }).getByText('Dojedziesz swoją linią: 10.')).toBeAttached();

    await page.goto('/konto/profil');
    await page.getByRole('button', { name: 'Usuń konto' }).click();
    await page.getByRole('dialog', { name: 'Usuń konto?' }).getByRole('button', { name: 'Tak, usuń konto' }).click();

    await expect(page).toHaveURL(/\/2026-11\?/);
    await page.getByRole('button', { name: 'Zaloguj się' }).click();
    const signIn = page.getByRole('dialog', { name: 'Zaloguj się' });
    await signIn.getByLabel('E-mail').fill('sp5@szkola.example.pl');
    await signIn.getByRole('button', { name: 'Wyślij link do logowania' }).click();
    await expect(page.getByText('Nie ma konta z tym adresem. Na wersji demo założymy je po kliknięciu.')).toBeVisible();
  });
});
