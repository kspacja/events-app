# Portal wydarzeń

Strona startowa portalu z wydarzeniami: widok tygodnia, wyszukiwanie zdaniem („Pokaż mi …”) i mapa z pinami.
Next.js (App Router), React, TypeScript, CSS Modules, MapLibre (OpenFreeMap). Backend `apps/api` (Hono, Drizzle, Postgres) serwuje Terminy przez HTTP; w dev portal domyślnie działa na MSW i nie potrzebuje bazy.

## Wymagania

- Node.js 22.9+
- pnpm 11 (`corepack enable` wystarczy, wersja jest w `packageManager`)
- Docker — tylko do pracy nad backendem (Postgres z pgvector)

## Uruchomienie lokalne

```bash
pnpm install
cp apps/portal/.env.example apps/portal/.env.local
pnpm dev
```

Repozytorium to monorepo (pnpm workspaces + Turborepo). `pnpm dev` z korzenia uruchamia wszystkie aplikacje; samą stronę: `pnpm --filter @events/portal dev`.

Strona: [http://localhost:3000](http://localhost:3000).

### Backend (`apps/api`)

```bash
docker compose up -d --wait db
cp apps/api/.env.example apps/api/.env
pnpm --filter @events/api db:migrate
pnpm --filter @events/api db:seed
pnpm --filter @events/api dev
```

`db:seed` czyści tabele schematu `events` i wstawia przykładowe dane liczone od dzisiejszego dnia (bieżący tydzień i 4 następne). Gdy dane się zestarzeją — w bazie nie ma Terminów na bieżący tydzień — uruchom go ponownie. Działa tylko na bazie pod `localhost`.

Testy integracyjne (`*.integration.test.ts`) idą na prawdziwym Postgresie: `pnpm --filter @events/api test:integration`. Wymagają `docker compose up -d --wait db`; same zakładają i migrują bazę `events_test` (adres: `TEST_DATABASE_URL`, tylko `localhost`). Nie wchodzą do `pnpm test`, więc bramki nie wymagają Dockera.

Schemat tabel: `apps/api/src/contexts/<kontekst>/schema.ts` (Drizzle, ADR-0009), diagram w `docs/database.md`. Po zmianie schematu `pnpm --filter @events/api db:generate --name <opis>` tworzy migrację SQL w `apps/api/drizzle/` — przejrzyj ją przed commitem.

API: [http://localhost:3001/health](http://localhost:3001/health) oraz `GET /occurrences?from=YYYY-MM-DD&to=YYYY-MM-DD[&forSchools=true|false]` (maks. 31 dni) — Terminy z Dób wydarzeń w zakresie, w kształcie z `@events/contract`; bez `forSchools` (albo `false`) program ogólny bez Wydarzeń szkolnych, `true` tylko Wydarzenia szkolne, inna wartość = 400; Termin łamiący kontrakt jest pomijany i logowany. Bez `apps/api/.env` API wypisuje błąd konfiguracji i czeka na zmiany; `pnpm dev` z korzenia nadal uruchamia portal na MSW.

| Zmienna (`apps/api/.env`) | Wartość | Znaczenie |
| --- | --- | --- |
| `DATABASE_URL` | `postgres://events:events@localhost:5432/events` | baza z `docker-compose.yml`; wymagany adres `postgres://` (komunikat błędu nie pokazuje wartości) |
| `PORT` | `3001` (domyślnie) | port API |
| `CORS_ORIGIN` | `http://localhost:3000` (domyślnie) | origin portalu, z którego przeglądarka może czytać API |
| `SENTRY_DSN` | (puste) | raportowanie błędów API do Sentry; bez wartości nic nie jest wysyłane |

Telemetria (API i portal): bez `OTEL_EXPORTER_OTLP_ENDPOINT` nic nie wychodzi z procesu (ADR-0011); do podglądu śladów lokalnie wystarczy `OTEL_TRACES_EXPORTER=console`. Próbkowanie 50% (`OTEL_TRACES_SAMPLER_ARG`). Logi to linie JSON z `trace_id`; `LOG_LEVEL` zmienia poziom.

#### Portal na lokalnym API

Domyślnie portal działa na MSW i nie potrzebuje bazy. Żeby czytał Terminy z `apps/api`, w `apps/portal/.env.local` ustaw `EVENTS_API_URL=http://localhost:3001` i usuń `API_MOCKING` (albo zostaw puste), uruchom API (powyżej) i zrestartuj portal. Po zmianie danych w bazie usuń `apps/portal/.next/cache/fetch-cache` i zrestartuj portal — trzyma odpowiedzi API 5 minut. Kategorie przychodzą z bazy: nowa Kategoria bez własnego tokenu koloru dostaje `--category-fallback`.

### Co dzieje się po drodze

| Krok | Co robi | Dlaczego |
| --- | --- | --- |
| `pnpm install` → `postinstall` (w `apps/portal`) | kopiuje worker MapLibre z `apps/portal/node_modules/maplibre-gl/dist` do `apps/portal/public/maplibre/` | Turbopack psuje domyślną ścieżkę workera, więc mapa ładuje go z `public/` (`setWorkerUrl`). Folder jest w `.gitignore`. |
| `pnpm dev` → `predev` | to samo kopiowanie, na wypadek zmiany wersji `maplibre-gl` | bez tych plików mapa jest pusta, a w konsoli pojawia się `Worker failed to load` |
| start serwera → `src/instrumentation.ts` | przy `API_MOCKING=enabled` uruchamia mock API (MSW) w procesie Node | front działa bez bazy i bez `apps/api`; MSW przechwytuje `fetch` z server components |
| strona owinięta w `BrowserMocking` | przy `API_MOCKING=enabled` rejestruje `public/mockServiceWorker.js` (MSW `setupWorker`) z tymi samymi handlerami | pod przyszłe zapytania z przeglądarki prosto do API (CORS), np. polubienie; czekają na start workera (`useMockingReady`) |

`pnpm build` ma analogiczny `prebuild`.

### Zmienne środowiskowe (`apps/portal/.env.local`)

| Zmienna | Wartość | Znaczenie |
| --- | --- | --- |
| `EVENTS_API_URL` | `http://api.events.local` (MSW) albo `http://localhost:3001` (lokalne `apps/api`) | adres API, z którego portal pobiera Terminy. Wymagany, musi być poprawnym adresem http(s). Brak wartości domyślnej. |
| `API_MOCKING` | `enabled` | uruchamia MSW, który w procesie odpowiada pod `EVENTS_API_URL`. Bez tego portal pyta prawdziwe API pod `EVENTS_API_URL` — zob. „Portal na lokalnym API”. |
| `ALLOW_PRODUCTION_MOCKING` | `yes` | tylko na produkcji Vercela (`VERCEL_ENV=production`): pozwala na `API_MOCKING=enabled`. Poza produkcją bez znaczenia. |
| `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN` | (puste) | raportowanie błędów serwera / przeglądarki do Sentry; bez wartości Sentry się nie uruchamia |
| `CLARITY_PROJECT_ID` | (puste) | nagrywanie sesji w Microsoft Clarity, tylko przy `API_MOCKING=enabled` i po zgodzie użytkownika na pasku na dole strony; bez wartości paska nie ma |

Konfiguracja jest walidowana przy starcie serwera, w hooku instrumentacji (`apps/portal/src/config/runtimeConfig.ts`). Błędna konfiguracja nie zatrzymuje serwera (Next 16): serwer działa dalej i odpowiada 500, a w logu jest czytelny komunikat z nazwami zmiennych (bez ich wartości). Na Vercel błąd ujawni się więc w czasie działania (po deployu), nie podczas builda.

Reguła produkcyjna: gdy `VERCEL_ENV=production`, wartość `API_MOCKING=enabled` jest odrzucana (500 z komunikatem), żeby błędny deploy nie serwował po cichu przykładowych danych — chyba że ustawiono też `ALLOW_PRODUCTION_MOCKING=yes` (produkcja świadomie na mockach). Reguła nie opiera się na `NODE_ENV`, bo lokalny `next start` też jest „produkcyjny”.

Mock serwuje przykładowe dane (`@events/repo`: Kategorie, Miejsca, Wydarzenia i Terminy) względem bieżącego tygodnia (i 4 następnych), więc dane zawsze są „aktualne”. Mock tylko wybiera Terminy z Dób wydarzeń w zakresie; nie odtwarza logiki backendu. `@events/repo` to model Wydarzeń bez frameworka i bez bazy; tabele są w `apps/api` (schemat Postgresa `events`).

## Skrypty

Bramki (z korzenia, przez Turborepo): `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`.

| Komenda | Opis |
| --- | --- |
| `pnpm dev` | serwer deweloperski |
| `pnpm --filter @events/portal dev` | tylko portal |
| `pnpm build` / `pnpm --filter @events/portal start` | build produkcyjny i uruchomienie portalu (MSW działa też tutaj, jeśli `API_MOCKING=enabled`) |
| `pnpm typecheck` | portal: `next typegen` + `tsc --noEmit` (typegen generuje typy tras Nexta, bez niego `tsc` pada na świeżym checkoucie); pakiety: `tsc --noEmit` |
| `pnpm lint` | ESLint |
| `pnpm test` | Vitest we wszystkich pakietach (portal: jsdom + MSW z tymi samymi handlerami co aplikacja) |
| `pnpm --filter @events/contract test` | testy samego kontraktu |
| `pnpm --filter @events/time test` | testy czasu lokalnego |
| `pnpm --filter @events/repo test` | testy modelu Wydarzeń (przykładowe dane, złączenie we Wpisy programu) |
| `pnpm test:e2e` / `pnpm test:visual` | testy e2e i regresja wizualna portalu (Playwright) — zob. niżej; nie wchodzą do bramek |

## Testy e2e i regresja wizualna

Playwright na buildzie produkcyjnym portalu na MSW (ADR-0012). Zegar serwera i przeglądarki stoi na środzie 18.11.2026, 08:00, więc przykładowe dane i zrzuty są za każdym razem takie same. Testy nie wychodzą do internetu (zdjęcia → płaska plansza, mapa zamaskowana). Zakres i decyzje: `docs/plans/stages/e2e-i-regresja-wizualna.md`.

| Komenda (z korzenia) | Opis |
| --- | --- |
| `pnpm test:e2e` | testy przepływów (`apps/portal/e2e/flows`); sam buduje portal do `apps/portal/.next-e2e` i uruchamia go na porcie 3210 |
| `pnpm test:visual` | regresja wizualna (`apps/portal/e2e/visual`); przeglądarka w Dockerze (obraz Playwrighta), bo wzorce to zrzuty z Linuksa — wymaga działającego Dockera |
| `pnpm test:visual:update` | odświeża wzorce po zamierzonej zmianie wyglądu; zmienione PNG idą do tego samego commita |

Pierwszy raz: `pnpm --filter @events/portal exec playwright install chromium` (przeglądarka dla `test:e2e`). Raport HTML po przebiegu: `pnpm --filter @events/portal exec playwright show-report e2e/.report`.

- Serwer na 3210 już działa → Playwright go użyje zamiast budować (poza CI). Po zmianach w kodzie zatrzymaj go albo usuń `apps/portal/.next-e2e`.
- `E2E_SKIP_BUILD=1` — uruchamia ostatni build e2e bez przebudowy.
- Regresja wizualna jest zgrubna: pierwszy ekran, desktop i telefon, różnica do 1% pikseli przechodzi. Ma wyłapać rozsypany układ albo brak sekcji, nie przesunięcie o piksel.
- Wersja `@playwright/test` jest przypięta; obraz w `.github/workflows/e2e.yml` musi mieć tę samą wersję.
- CI: `.github/workflows/e2e.yml` (GitHub Actions) — e2e i zrzuty w tym samym obrazie Playwrighta; przy porażce raport jest artefaktem joba.

## Adresy do sprawdzenia

- `/` — bieżący tydzień
- `/?when=today` · `/?when=tomorrow` · `/?when=weekend`
- `/?from=2026-10-03&to=2026-10-08` — własny przedział (maks. 31 dni; zły zakres wraca do bieżącego tygodnia z komunikatem)
- `/?time=morning|noon|afternoon|evening|night` — pora dnia (noc 22:00–04:00)
- `/?timeFrom=21:00&timeTo=04:00` — własne godziny (`timeTo` opcjonalne, domyślnie 04:00)

Doba wydarzeń kończy się o 04:00: wydarzenie z niedzieli 01:30 należy do soboty.

## Typowe problemy

- **Pusta mapa, `Worker failed to load`** — brak plików w `apps/portal/public/maplibre/`. Folder jest generowany (nie ma go w repozytorium, jest w `.gitignore`); `pnpm install` i `pnpm dev` go odtwarzają, a ręcznie: uruchom `node scripts/copy-maplibre-worker.mjs` w `apps/portal`.
- **„Nie udało się wczytać wydarzeń”** — brak `apps/portal/.env.local`, albo `API_MOCKING` nie jest `enabled`, a `apps/api` pod `EVENTS_API_URL` nie działa. Po zmianie env zrestartuj serwer.
- **Pusty tydzień na lokalnym API** — przykładowe dane w bazie się zestarzały; uruchom ponownie `pnpm --filter @events/api db:seed` i wyczyść `apps/portal/.next/cache/fetch-cache`.
- **Zmiany w danych mocka nie są widoczne** — Next trzyma odpowiedzi API w `apps/portal/.next/cache/fetch-cache` (5 min, przeżywa rebuild). Usuń `apps/portal/.next/cache/fetch-cache` i zrestartuj serwer.
- **`typecheck` zgłasza błąd w `.next/dev/types/...`** — nieaktualne typy po `next dev`. Usuń `apps/portal/.next` i uruchom ponownie.

## Struktura

- `apps/portal` — aplikacja Next.js (`@events/portal`); dalsze aplikacje (studio, moderation, worker) dojdą w `apps/`
- `apps/api` — backend HTTP (`@events/api`, Hono, ADR-0008); `docker-compose.yml` w korzeniu daje mu Postgresa z pgvector
- `packages/time` (`@events/time`) — czas lokalny (Europe/Warsaw): dzień kalendarzowy, doba wydarzeń kończąca się o 04:00, DST; źródła TS, bez builda
- `packages/contract` (`@events/contract`) — wspólny kontrakt: model odczytu Wpisu programu (`/listing`), transport HTTP (`/occurrences-http`), interfejs źródła Terminów z błędem i kolejnością (`/source`); źródła TS, bez builda
- `packages/repo` (`@events/repo`) — model Wydarzeń (Kategorie, Miejsca, Wydarzenia, Terminy) i przykładowe dane dla mocka; źródła TS, bez builda
- `packages/ui` (`@events/ui`) — tokeny CSS (`@events/ui/tokens.css`); fonty zostają w layoucie portalu
- `packages/typescript-config` — wspólne `tsconfig` (strict) i wariant dla Nexta
- `packages/eslint-config` (`@events/eslint-config`) — wspólny ESLint: granice importów (bez importów w głąb `src` pakietu i bez ścieżek względnych między pakietami/aplikacjami; pakiety bez Reacta/Nexta i bez importu aplikacji) oraz reguły wymagające typów
- `docs/adr`, `docs/contexts`, `CONTEXT-MAP.md` — decyzje i mapa kontekstów
- `docs/database.md` — schemat bazy (diagram Mermaid)
- `HANDOFF.md`, `*.dc.html` — referencja UI (nie kod produkcyjny)
- `docs/plans` — plan wdrożenia architektury (`architecture-roadmap.md`) i pliki etapów (`stages/`)

### Wnętrze `apps/portal`

- `src/app` — strona startowa, `loading`, `error`
- `src/lib/format.ts` — formatowanie dat i godzin po polsku (na bazie `@events/time`); obok `logger.ts`
- `src/features/events/source` — port `OccurrenceSource` i adapter HTTP (server-only); dowolny zakres, adapter sam dzieli zapytania po ≤31 dni
- `src/features/events/schedule.ts` — „Program”: reguła aktywnego wydarzenia, tygodnie, licznik, punkty mapy
- `src/features/events/components` — siatka dni, karty, mapa
- `src/features/search/searchQuery.ts` — kontrakt URL: odczyt zapytania i link po zmianie filtra
- `src/features/search/filters.ts` + `components/FilterChip.tsx` — chipy zdania jako definicje filtrów (data, pora)
- `src/mocks` — dane i handlery MSW
