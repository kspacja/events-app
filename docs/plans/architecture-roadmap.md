# Plan wdrożenia architektury

Realizacja ADR-0001…0014 etapami. Pojęcia: `CONTEXT-MAP.md`. Decyzje: `docs/adr/`.

**Bramki** = `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` uruchomione z katalogu głównego.

## Proces kroku

Etap dzieli się na kroki. Każdy krok przechodzi te punkty po kolei:

1. **Zakres** — zakres i decyzje kroku są zapisane w pliku etapu (`stages/`). Ustalenia z rozmowy trafiają tam przed implementacją.
2. **Implementacja** — commit(y) bez pusha; bramki zielone, smoke test portalu (`API_MOCKING=enabled`, świeży serwer — stary zatrzymany po porcie) przechodzi. Zmiana schematu bazy aktualizuje diagram w `docs/database.md`.

Koniec etapu: **code review w dwóch osiach** całego etapu (Standards + Spec, równolegle, punkt odniesienia = commit sprzed etapu; Spec = plik etapu + ADR-y) — każda uwaga poprawiona albo wpisana do „Odłożone” z powodem; potem status w tabeli zaktualizowany. Po krokach nie robimy code review (od 2026-10-09, koszt tokenów). Przegląd architektury robimy raz, na samym końcu, po ostatnim etapie: użytkownik uruchamia `/mattpocock-skills:improve-codebase-architecture` (model nie może go wywołać), a plan jest zamknięty, gdy każdy kandydat jest wdrożony, odłożony albo odrzucony. Po etapach — także tych z pełnym numerem — nie robimy żadnego przeglądu architektury, nawet wąskiego.

## Etapy

Od 2026-11-22 strona główna to miesiąc dla szkół pod `/RRRR-MM` (etap 3.13); dawna strona główna i tydzień dla szkół leżą bez tras w `app/_odlozone/`.

| Etap | Cel | Status | Szczegóły |
| --- | --- | --- | --- |
| 0. Monorepo | pnpm + Turborepo, `apps/portal`, pakiety współdzielone | zrobione | historia gita |
| 0.5 Porządki | czas lokalny, seam odczytu Terminów, wybór Terminu na mapie | zrobione | historia gita |
| 0.6 Gotowość do etapu 1 | interfejs źródła Terminów w pakiecie, Kategoria jako dane, przykładowy Katalog | zrobione | [stages/0.6-gotowosc-do-etapu-1.md](stages/0.6-gotowosc-do-etapu-1.md) |
| 1. Backend + baza | `apps/api` (Hono + Drizzle) serwuje Terminy z Postgresa, portal czyta przez HTTP (ADR-0008) | zrobione | [stages/1-baza-i-katalog.md](stages/1-baza-i-katalog.md) |
| 1.5 Obserwowalność | ślady, metryki, logi i błędy z portalu i API (OpenTelemetry, Sentry — ADR-0011); worker w etapie 5; nagrywanie sesji w Clarity na MSW | zrobione (bez wybranego backendu i DSN) | [stages/1.5-obserwowalnosc.md](stages/1.5-obserwowalnosc.md) |
| 2. Tożsamość | konta `Attendee`, `Organizer`, `Moderator`, `Guest` (ADR-0004, 0005) | — | — |
| 3. Studio | `apps/studio`: Organizator dodaje Wydarzenia, Terminy, Miejsca, Zgłoszenia; ustawia też Oznaczenie szkolne (`forSchools`, etap 3.5); formularze na Mantine (ADR-0010) | — | — |
| 3.5 Strona dla szkół | podstrona portalu: Kalendarz miesiąca zamiast Zapytania, afisz wybranego tygodnia, tylko Wydarzenia z Oznaczeniem szkolnym | zrobione (na MSW i przykładowych danych; Oznaczenie szkolne ustawi Studio w etapie 3) | [stages/3.5-strona-dla-szkol.md](stages/3.5-strona-dla-szkol.md) |
| 3.6 Filtry dla szkół | prototyp UI filtrów strony dla szkół na MSW (grupa wiekowa, przedmiot, liczba uczestników, rodzaj, cena); mapa w oknie modalnym | zrobione (na MSW) | [stages/3.6-filtry-dla-szkol.md](stages/3.6-filtry-dla-szkol.md) |
| 3.7 Widok miesiąca dla szkół | alternatywny widok `/dla-szkol/miesiac/RRRR-MM`: siatka miesiąca z paskami Wydarzeń, kafelek po najechaniu, szuflada dnia, pływające filtry i mapa | zrobione (na MSW) | [stages/3.7-miesiac-dla-szkol.md](stages/3.7-miesiac-dla-szkol.md) |
| 3.8 Miejscowość | filtr Miejscowości z zasięgiem (km) na stronie głównej i `/dla-szkol` z UI wyboru (wyszukiwanie, zasięg, „Użyj mojej lokalizacji”); słownik Miejscowości z PRNG; Miejsce wskazuje Miejscowość; domyślnie zgadnięta z IP, zasięg 25 km | — | [stages/3.8-miejscowosc.md](stages/3.8-miejscowosc.md) |
| 3.9 Szczegóły wydarzenia | okno ze szczegółami Wydarzenia po kliknięciu w miesiącu `/dla-szkol`: zdjęcie, termin, Miejsce, cena, kategorie, cechy szkolne, opis, przycisk „Skontaktuj się” (prototyp na MSW) | zrobione (na MSW; opis i Cechy szkolne podaje tylko MSW) | [stages/3.9-szczegoly-wydarzenia.md](stages/3.9-szczegoly-wydarzenia.md) |
| 3.10 Wyszukiwarka | pole na zielonym pasku, okno z podpowiedziami (słowa kluczowe w okolicy / w całej Polsce, Organizatorzy, Miejsca), lista wyników `/szukaj`, strona Organizatora (szkic), „Dowiedz się więcej” w oknie Wydarzenia | w toku (na MSW) | [stages/3.10-wyszukiwarka.md](stages/3.10-wyszukiwarka.md) |
| 3.11 Strona wydarzenia | `/wydarzenie/<id>`: galeria, opis, cele edukacyjne, podstawa programowa, termin i cena, kontakt, FAQ, lokalizacja, podobne wydarzenia | w toku (na MSW) | [stages/3.11-strona-wydarzenia.md](stages/3.11-strona-wydarzenia.md) |
| 3.12 Konto nauczyciela | rejestracja (nazwa, e-mail) i logowanie linkiem w oknie, Zapisane, kontakt z Organizatorem (Wątki), pulpit, powiadomienia pod dzwonkiem na pasku, profil z adresem i liniami, usunięcie konta; dane w `localStorage` | zrobione (na MSW) | [stages/3.12-konto-nauczyciela.md](stages/3.12-konto-nauczyciela.md) |
| 3.13 Miesiąc jako strona główna | `/` otwiera bieżący miesiąc dla szkół pod `/RRRR-MM`; stare adresy `/dla-szkol/…` przekierowują; dawna strona główna i tydzień bez tras | zrobione (na MSW) | [stages/3.13-miesiac-strona-glowna.md](stages/3.13-miesiac-strona-glowna.md) |
| Testy e2e i wizualne | Playwright na MSW z zamrożonym czasem: e2e przepływów `/dla-szkol` (miesiąc, okno i strona wydarzenia, Organizator, wyszukiwarka) i zgrubna regresja wizualna całych stron, polska strona 404; uruchamiane lokalnie, bez CI (ADR-0012) | zrobione (na MSW) | [stages/e2e-i-regresja-wizualna.md](stages/e2e-i-regresja-wizualna.md) |
| Analityka GA4 | odsłony i zdarzenia portalu w GA4 po zgodzie na wspólnym pasku z Clarity; parametry Wydarzenia i ścieżka wokół niego; zapis w kafelku, logowanie demo (ADR-0014) | czeka na przegląd i DebugView | [stages/analityka-ga4.md](stages/analityka-ga4.md) |
| 4. Moderacja | `apps/moderation`: kolejka Zgłoszeń i decyzje | odłożony: rola Moderatora jest w Tożsamości (etap 2); `apps/moderation` i jej UI nie budujemy na razie. Do tego czasu Zgłoszenia ze Studio są dopuszczane automatycznie (Zgłoszenie i jego stan zostają w modelu, decyzję podejmuje system) | — |
| 5. Rekomendacje | `packages/recommendations`, `apps/worker`, Reakcje, `ColdStart` (ADR-0003, 0007) | — | — |
| 6. Import i Kanały | import CSV, Kanał JSON Zaufanego Organizatora (cyklicznie i na webhook) | — | [stages/6-import-i-kanaly.md](stages/6-import-i-kanaly.md) |
| 7. Wdrożenie | Vercel, Neon, Railway/Fly, CI (ADR-0006) | w toku: release Preview na MSW | [stages/7-wdrozenie.md](stages/7-wdrozenie.md) |

Plik etapu powstaje, gdy etap rusza: cel, kroki, decyzje, otwarte pytania, kryterium ukończenia.

## Odłożone

Świadomie odłożone ustalenia z przeglądów. Wracamy do nich, gdy zmienia się dany obszar.

- Przewijanie do mapy po wyborze Terminu z karty działa też na desktopie — rdzeń wyboru nie wie, czy mapa jest rozwinięta.
- Zapasowe kolory mapy w `EventsMap` dublują tokeny — siatka bezpieczeństwa.
- Liniowe `points.find` przy kliknięciu w mapę — wystarcza przy tej skali.
- `isCalendarDay` mapuje lata 0–99 przez `Date.UTC` — bez znaczenia dla domeny.
- Lint nie blokuje względnych importów korzenia sąsiedniego pakietu (`../time` bez `/src`) — importy idą przez `@events/*`.
- Filtr Doby wydarzeń (z `forSchools`) jest w kilku miejscach: handler MSW, test zgodności w `occurrences.integration.test.ts`, pomocnicza funkcja `sampleEvents.test.ts` — po jednej linii, a backend liczy go w SQL.
- Brak wspólnego generatora Wpisów programu do testów — nowe wymagane pole kontraktu zmienia kilkanaście obiektów testowych; robimy przy następnym takim polu.
- Zmiana kontraktu z nowym wymaganym polem: wdrażamy najpierw API, potem portal (etap 7).
- Reguła produkcyjna portalu patrzy tylko na `VERCEL_ENV`: samodzielny `next start` z `API_MOCKING=enabled` uruchomiłby mock (także worker w przeglądarce) — etap 7.
- `CORS_ORIGIN` to jeden origin (nie obsłuży adresów podglądu Vercela), a brak w produkcji oznacza `localhost` — etap 7.
- Brak testu `EventsMap`: lot do Terminu bez punktu jest potwierdzany tylko w kodzie adaptera, sprawdzony w Chrome — wymaga osobnego zestawu testów mapy.
- Lista aplikacji niedostępnych dla pakietów w lincie jest wpisana ręcznie obok `DEPENDENCY_MAP` — przy nowej aplikacji trzeba dopisać ją w dwóch miejscach.
- `apps/api/src/config.ts` składa komunikaty inline zamiast nazwanej `problemsOf` jak w portalu — kosmetyka.
- Postgres z `docker-compose.yml` nasłuchuje na wszystkich interfejsach (`5432:5432`), nie tylko `127.0.0.1` — lokalne hasło deweloperskie.
- Wspólny kod konfiguracji (klasa błędu, `blankAsUnset`, komunikaty bez wartości) jest w portalu i w API — wydzielamy przy trzeciej aplikacji.
- `console.*` w seedzie API (narzędzie CLI) i w przeglądarce (start workera MSW) — logger pino jest tylko na serwerach.
- Sentry 10.78 ciągnie `@opentelemetry/core` 2.12, który chce `@opentelemetry/api` <1.10 (mamy 1.10) — ostrzeżenie peer; Sentry nie stawia własnego SDK, więc konflikt nie działa. Przy aktualizacji Sentry sprawdzamy, czy znikło.
- Mapy źródeł do Sentry (`withSentryConfig`, `@sentry/cli`) — gdy Sentry dostanie DSN i token.
- Next wypisuje „Unexpected root span type 'AppRender.fetch'” przy `fetch` poza żądaniem (MSW na starcie) — ostrzeżenie Nexta, bez wpływu na ślady żądań.
- Logi portalu nie idą przez OTLP: Next pakuje pino, więc instrumentacja pino go nie łata — przy wyborze backendu (np. `serverExternalPackages` + instrumentacja pino).
- Wspólny moduł telemetrii portalu i API — wydzielamy, gdy dojdzie worker (trzecia aplikacja).
- Telemetria ustawia domyślne wartości przez zmianę `process.env` zamiast opcji `NodeSDK` — przy wyborze backendu.
- Sentry w przeglądarce ładuje się przez dynamiczny import, więc błędy sprzed jego załadowania (np. hydratacji) przepadają — wracamy, gdy ustawimy DSN.
- `Sentry.init` w API wykonuje się jako efekt uboczny importu modułu `errors.ts`.
- Baza nie pilnuje formatu danych: format id i sluga, niepusta etykieta, niepuste `name` i `city` Miejsca (także w kontrakcie i modelu), powtórzone Kategorie w kontrakcie, `NaN` we współrzędnych i cenach, ceny z więcej niż 2 miejscami po przecinku (`numeric(10,2)` je zaokrągla) — dziś dane wchodzą tylko przez seed ze sprawdzonego modelu; wracamy, gdy Studio zacznie zapisywać (etap 3).
- Tabele bez `created_at` / `updated_at` — dochodzą z pierwszymi zapisami w Studio (etap 3).
- Cechy szkolne Wydarzenia (wiek, klasy) i filtry strony dla szkół — po researchu (etap 3.5, „Otwarte”).
- Obwódka fokusu dni na skrajnych kolumnach Kalendarza miesiąca może być przycięta — sprawdzamy w Chrome na końcu planu.
- Publiczne API Organizatorów — zastąpione Kanałem; wracamy, gdy pojawi się potrzeba zapisu z zewnątrz.
- Siedem zmiennych CSS w `DayColumn`, `WeekGrid` i `StripControls` (`--week-frame`, `--week-radius`, `--week-shadow`, `--week-align-phone`, `--day-card-*`, `--strip-fade*`) ustawia tylko strona główna — przy przeróbce tygodnia dla szkół na ten sam wygląd stają się domyślnym wyglądem albo jednym wariantem komponentu.
- Tokeny `--color-ground`, `--color-rule`, `--color-event-bar` w `@events/ui` obok złotego `--color-border`, który obie przerobione strony nadpisują — porządkujemy motyw razem z tygodniem dla szkół.
- Powielenia tydzień/miesiąc: odczyt filtrów i źródła w `loadWeekSchedule`/`loadMonthSchedule`, liczenie aktywnych wpisów, odmiana z `Intl.PluralRules` w trzech plikach, `@keyframes revealed` w dwóch, przygaszanie minionych dni (0.1 i 0.4) — wydzielamy przy następnej zmianie któregoś z widoków.
- `WEEK_DAYS` w `monthCounts.ts` zamiast `DAYS_IN_WEEK` z `@events/time` i podwójny filtr `isPastWeek` w `splitPassedWeeks` — kosmetyka.
- Na telefonie minione dni bieżącego tygodnia w miesiącu są ukryte stylem, a ich punkty zostają na mapie — „Pokaż w miesiącu” trafia wtedy w ukryty pasek.
- Drizzle wpisuje parametry zapytania także do `err.message` i `err.stack` („params: …”), więc maska `err.params` ich tam nie zakrywa — dziś to daty; przed pierwszym zapytaniem z danymi osobowymi (etap 2) filtr komunikatu błędu.
- Okno szczegółów Wydarzenia (etap 3.9): pasek i karta w jego podglądzie to dwa przystanki Tab na jedno Wydarzenie, a `aria-describedby` na podgląd z przyciskiem w środku czyta się rozwlekle; rozciągnięty przycisk karty zasłania tekst przed zaznaczaniem — przy przeglądzie dostępności.
- Cechy szkolne w kontrakcie to dowolne napisy, nie sprawdzane z opcjami filtrów; progi ceny (20/30/300/600) są i w etykietach opcji, i w `priceBands`; `'osoba'`/`'grupa'` jako napisy — porządkujemy, gdy Cechy szkolne trafią do bazy (Studio, etap 3).
- `apps/moderation` i jej UI (etap 4) — rola Moderatora zostaje w Tożsamości i w domenie; Zgłoszenia dopuszczane automatycznie, dopóki nie ma UI decyzji.
- Pojęcie Nauczyciel (`Teacher`) dla konta, którym może być też szkoła, placówka albo fundacja (2026-11-22): w UI teksty są już neutralne; nazwę pojęcia w słowniku i w kodzie zmieniamy razem z kontami dla kilku osób (etap 3.12).
- Zmiana e-maila konta Nauczyciela (2026-11-21): nie robimy — przy logowaniu linkiem e-mail jest jedynym dowodem tożsamości; inny adres = usunięcie konta i nowa rejestracja (etap 3.12).
- Powiadomienia o zmianie dostępności nie patrzą, kiedy Wydarzenie zapisano (etap 3.12): atrapa daje tylko zmiany z ostatnich 3 dni, więc z filtrem `savedAt` demo nie pokazałoby żadnej; prawdziwe wykrywanie zmian po zapisaniu — z workerem (etap 5).
- Ramka demo „Sprawdź skrzynkę” mówi wprost, że konta z tym adresem nie ma (etap 3.12) — to atrapa e-maila; główny tekst nie zdradza, czy konto istnieje.
- Zużyty albo wygasły link logowania przy już zalogowanym koncie prowadzi na `/konto` zamiast „Ten link już nie działa” (etap 3.12) — drobiazg.
- Komunikaty walidacji i przykładowa odpowiedź Organizatora są w `forms.ts` / `teacherData.ts`, nie w `labels.ts` — tak jak komunikaty w `packages/contract` (etap 3.12).
- Dawna strona główna (afisz tygodnia dla Odbiorcy, zdanie „Pokaż mi …”) i tydzień dla szkół (2026-11-22): kod bez tras w `apps/portal/src/app/_odlozone/`; wracamy, gdy portal znów będzie miał część dla Odbiorców albo widok tygodnia (etap 3.13).
- Odłożony tydzień dla szkół (`app/_odlozone/tydzien-dla-szkol`) wpisuje typ parametrów ręcznie zamiast `SearchParamsInput` — parser filtrów nie przyjmuje tablic tylko do odczytu; kod i tak leży bez trasy (etap 3.13).
- Czas dojazdu od szkoły nauczyciela do Miejsca (daleka przyszłość, 2026-11-21): do wyboru usługa — Google Routes API (płatne; regulamin może wymagać mapy Google, a my mamy MapLibre), HERE (komunikacja publiczna, darmowy próg), Jakdojade (bez publicznego API, tylko umowa partnerska), własny OpenTripPlanner na rozkładach GTFS miast albo OSRM/Valhalla dla samochodu. Do sprawdzenia cenniki i regulaminy, gdy wrócimy do tematu; do tego czasu link do Google Maps z celem (etap 3.11).
- Promowanie wybranych Wydarzeń na stronie Organizatora (wyróżnione na górze listy najbliższych wydarzeń), tylko dla szkół — wartość biznesowa: płatna albo pakietowa widoczność dla instytucji; rozważamy razem z modelem biznesowym (etap 3.10).
- Szybsze przełączanie tygodni na `/dla-szkol` (produkcyjnie): `experimental.staleTimes.dynamic` (np. 300 s), żeby odwiedzony tydzień wracał z cache przeglądarki, oraz `router.prefetch` dwóch następnych tygodni w `WeekNavigationProvider` (pełne pobranie, 5 min). Szkielet `WeekArea` zostaje na skoki do odległych tygodni. `'use cache'` na `loadWeekSchedule` niepotrzebne: wymaga `cacheComponents`, a dane już cache'uje `fetch` z `revalidate` (ADR-0008).

## Testowanie

MCP Chroma użyj tylko na samym końcu - po realizowaniu całego planu.
