---
status: proposed
---

# Testy e2e i regresja wizualna na Playwright, na MSW i z zamrożonym czasem

Testy e2e i regresję wizualną portalu robimy jednym darmowym narzędziem: Playwright (`@playwright/test`) z wbudowanym `toHaveScreenshot`. Portal w testach to build produkcyjny na MSW (te same przykładowe dane co w dev), a zegar serwera i przeglądarki stoi na stałej chwili (środa 18.11.2026, 08:00), bo przykładowe dane są liczone od „dziś”. Wzorce zrzutów to zrzuty z Linuksa: przeglądarka działa w oficjalnym obrazie Dockera Playwrighta. Testy uruchamiamy lokalnie; CI na razie nie ma (decyzja 2026-11-21).

Powód: jedno narzędzie na oba rodzaje testów, bez kont i limitów zewnętrznych usług; porównanie zrzutów w repozytorium wystarcza, gdy pytanie brzmi „czy coś się nie wysypało”, a nie „czy przesunął się piksel”.

- Regresja wizualna jest zgrubna: cała strona (z otwartym oknem albo szufladą — tylko ekran, bo są przyklejone do ekranu), tolerancja koloru `threshold: 0.3`, różnica do 1% pikseli przechodzi; mapy są maskowane, zdjęcia z internetu zastąpione płaską planszą, animacje wyłączone.
- Zegar serwera przesuwa preload `e2e/support/freeze-time.mjs` (`NODE_OPTIONS=--import`), bez zmian w kodzie aplikacji; przeglądarce — `page.clock`.
- Build e2e idzie do osobnego katalogu (`.next-e2e`), żeby build z przesuniętym zegarem nigdy nie trafił do zwykłego `next start`.
- Testy nie wychodzą do internetu: obrazy dostają planszę, reszta zewnętrznych żądań jest blokowana; każdy test kończy się sprawdzeniem, że w stronie nie poleciał żaden nieobsłużony błąd.

## Considered Options

- **Chromatic / Percy / Argos / Applitools** — odrzucone: płatne powyżej darmowego progu albo wymagają konta i wysyłania zrzutów na zewnątrz.
- **BackstopJS / Lost Pixel (self-hosted)** — odrzucone: drugie narzędzie obok e2e, a Playwright robi to samo.
- **Cypress** — odrzucony: regresja wizualna tylko przez wtyczki, słabsza obsługa wielu kart i kontekstów, wolniejszy w CI.
- **Wzorce zrzutów osobno dla macOS i Linuksa** — odrzucone: dwa komplety do utrzymania, a macOS i tak różni się fontami od CI.
- **Tylko pierwszy ekran zamiast całej strony** — odrzucone (2026-11-21): mniej fałszywych alarmów, ale nie widać, co się dzieje niżej (na telefonie np. termin i kontakt na stronie wydarzenia). Koszt całej strony: zmiana treści, która przełamie linię, przesuwa wszystko niżej i wymaga odświeżenia wzorców.

## Consequences

- Do `pnpm test:visual` na Macu potrzebny jest działający Docker; obraz ma ok. 2 GB.
- Wersja `@playwright/test` jest przypięta dokładnie, a obraz Dockera bierze tę samą wersję — po podbiciu odświeżamy wzorce.
- Zamierzona zmiana wyglądu = `pnpm test:visual:update` w tym samym commicie; zmiana wzorców jest widoczna w diffie PR-a.
- Testy e2e i wizualne nie wchodzą do bramek (`pnpm test`) — wymagają przeglądarki i builda; uruchamiamy je ręcznie (`pnpm test:e2e`, `pnpm test:visual`). Gdy dojdzie CI, job powinien działać w tym samym obrazie Playwrighta (sprawdzone lokalną symulacją).
