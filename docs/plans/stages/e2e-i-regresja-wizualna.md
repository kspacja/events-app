# Testy e2e i regresja wizualna

**Cel:** testy e2e najważniejszych przepływów strony dla szkół i zgrubna regresja wizualna („czy nic się nie wysypało”), na darmowych narzędziach i na mockach (MSW).

**Zakres (2026-11-21):** tylko `/dla-szkol` i to, co z niej wychodzi — miesiąc, okno wydarzenia, szuflada dnia, filtry, Miejscowość, mapa, wyszukiwarka, wyniki `/szukaj`, strona wydarzenia, strona Organizatora. Strona główna poza zakresem (decyzja użytkownika). Tydzień `/dla-szkol/<tydzień>` też pominięty, bo roadmapa go na razie omija.

Decyzja techniczna: [ADR-0012](../../adr/0012-e2e-i-regresja-wizualna-na-playwright.md). Jak uruchomić: README, „Testy e2e i regresja wizualna”.

## Decyzje (podjęte w nocy 2026-11-21, do przejrzenia rano)

- **Narzędzie:** Playwright 1.65.1 (e2e + `toHaveScreenshot`), tylko Chromium. Bez usług zewnętrznych.
- **Dane:** build produkcyjny portalu na MSW (`API_MOCKING=enabled`), osobny katalog `.next-e2e`, port 3210.
- **Czas:** serwer i przeglądarka stoją na środzie 18.11.2026, 08:00 (Warszawa) — przed pierwszym wydarzeniem dnia, więc nic nie jest „wyblakłe”. Serwerowi zegar przesuwa preload (`e2e/support/freeze-time.mjs`), który podmienia `Date`; zegar dalej tyka od tej chwili. Podmieniony `Date` ma te same pola statyczne i ten sam `Date.prototype` co prawdziwy: Next 16 owija `Date`, kopiując jego własne pola statyczne (bez nich `Date.UTC is not a function`), a `@date-fns/tz` przepisuje metody znalezione na `Date.prototype` (z osobnym prototypem godziny w strefie UTC wychodziły o godzinę przesunięte i MSW odrzucał Terminy).
- **Strefa serwera:** `TZ=UTC`, jak na Vercelu i w CI. Ostatni błąd wyżej był niewidoczny na Macu (strefa systemu = Warszawa) i wyszedł dopiero w symulacji CI w kontenerze.
- **Miejscowość:** MSW zgaduje Wrocław 25 km — testy z tego korzystają (`MONTH_URL` w `e2e/support/clock.ts`).
- **Sieć:** testy nie wychodzą do internetu. Zdjęcia (Wikimedia) dostają płaską planszę, kafelki mapy (OpenFreeMap) i reszta zewnętrznych żądań są blokowane.
- **Błędy strony:** każdy test kończy się sprawdzeniem, że w przeglądarce nie poleciał nieobsłużony wyjątek (`pageerror`).
- **Regresja wizualna, zgrubna:**
  - tylko pierwszy ekran (desktop 1440×900 i telefon Pixel 7);
  - `threshold: 0.3` (tolerancja koloru piksela), `maxDiffPixelRatio: 0.01`;
  - mapy zamaskowane, animacje wyłączone, kursor ukryty.
- **Platforma wzorców:** Linux. Na Macu przeglądarka chodzi w obrazie `mcr.microsoft.com/playwright:v1.65.1-noble` (`playwright run-server`), testy i portal zostają na hoście. W CI cały job działa w tym samym obrazie.
- **CI:** GitHub Actions (`.github/workflows/e2e.yml`) na push do `main` i `demo`, na PR i ręcznie; przy porażce raport HTML jako artefakt (7 dni).

## Co jest pokryte

E2E (`apps/portal/e2e/flows`, 15 testów):

- miesiąc: zgadnięta Miejscowość i „Zgadza się” (zapamiętane), dzisiejszy dzień i licznik, przełączanie miesięcy, filtr grupy wiekowej (adres i licznik), „Więcej filtrów” → przedmiot, okno wydarzenia (adres `wydarzenie=`, zamykanie), szuflada dnia, okno mapy, zmiana Miejscowości na Kraków;
- wyszukiwarka: podpowiedzi (słowa kluczowe, Organizatorzy, Miejsca), Enter → `/szukaj` w okolicy, skrót `/` i podpowiedź Organizatora, Esc;
- strona wydarzenia: wejście z „Dowiedz się więcej”, termin, kontakt, lokalizacja i link do Google Maps, opis, FAQ, podobne; okruszki → Organizator → „Wróć do kalendarza”; strona 404 dla nieznanych.

Wygląd (`apps/portal/e2e/visual`, 8 widoków × 2 rozmiary): miesiąc, miesiąc z oknem wydarzenia, z szufladą dnia, z filtrami, wyszukiwarka z podpowiedziami, wyniki wyszukiwania, strona wydarzenia, strona Organizatora.

## Sprawdzone progi (próby z wstrzykniętym CSS na stronie wydarzenia)

| Zmiana | Wynik |
| --- | --- |
| styl rozsypany (`display: block` wszędzie) | wyłapane (18–23% pikseli) |
| znika prawa kolumna (termin, kontakt, lokalizacja) | wyłapane na desktopie (2%); na telefonie jest poniżej pierwszego ekranu — tam pilnują jej testy e2e |
| cała treść przesunięta o 2 px | wyłapane (3%) |
| inny odcień koloru akcentu | przechodzi |
| inne słowo w tytule | desktop przechodzi; telefon wyłapuje (tytuł łamie się inaczej i przesuwa resztę ekranu) |

Stabilność: e2e 45/45 przy `--repeat-each=3`, wygląd 48/48 przy `--repeat-each=3`; różnica między przebiegami 0 pikseli. Symulacja joba CI (czysty `git archive` w obrazie Playwrighta, `pnpm install`, e2e, zrzuty): 15/15 i 16/16 — wzorce zrobione na Macu przez Dockera zgadzają się z przebiegiem w całości w kontenerze.

## Znaleziska po drodze

- **Nieznane wydarzenie / Organizator zwraca HTTP 200, nie 404.** `notFound()` w `page.tsx` działa, ale strona strumieniuje się za `loading.tsx`, więc status 200 jest już wysłany; do tego strona 404 jest domyślna, po angielsku („This page could not be found.”). Test sprawdza to, co widać, nie status. Do decyzji: własne `not-found.tsx` po polsku; status 404 wymagałby sprawdzenia istnienia przed strumieniowaniem (np. w `generateMetadata` albo w proxy).
- `TopBar.tsx`: dwa nieużywane importy (`SCHOOLS_PATH`, `SCHOOLS_LABELS`) — ostrzeżenia ESLint sprzed tej zmiany, nie ruszałem.

## Do dyskusji

1. **Pierwszy ekran czy cała strona?** Teraz pierwszy ekran (mniej fałszywych alarmów). Pełna strona złapie więcej, ale zmiana treści przesuwa wszystko niżej.
2. **Próg 1%** — czy taki poziom „zgrubności” pasuje? Da się podnieść do 2% (wtedy zniknięcie prawej kolumny na desktopie byłoby na granicy).
3. **Czy e2e ma zastąpić ręczny smoke test w „Procesie kroku”?** Propozycja: punkt 2 roadmapy — zamiast ręcznego smoke testu `pnpm test:e2e` (i `pnpm test:visual`, gdy zmienia się wygląd). Nie zmieniałem procesu bez rozmowy.
4. **CI na GitHub Actions** — darmowe (publiczne repo bez limitu, prywatne 2000 min/mies.); jeden przebieg to kilka minut. Plik jest dodany, ale nic nie zostało wypchnięte. Czy chcemy też bramki (`typecheck`, `lint`, `test`) w tym samym workflow?
5. **Tydzień `/dla-szkol/<tydzień>` i strona główna** — pominięte. Dodać choćby po jednym zrzucie „czy się otwiera”?
6. **Inne przeglądarki** (WebKit = Safari, Firefox) — tylko Chromium, żeby było szybko. Nauczyciele na iPadach/iPhonach mogą uzasadniać WebKit choćby dla zrzutów telefonu.
7. **404** — zob. „Znaleziska”.

## Kryterium ukończenia

`pnpm test:e2e` i `pnpm test:visual` zielone lokalnie; workflow w CI zielony po pierwszym pushu; decyzje z „Do dyskusji” rozstrzygnięte i wpisane wyżej.
