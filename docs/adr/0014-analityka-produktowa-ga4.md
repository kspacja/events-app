---
status: accepted
---

# Analityka produktowa w GA4, po zgodzie, obok Clarity

Portal wysyła do Google Analytics 4 odsłony i nazwane zdarzenia (kliknięcia w kalendarzu, oknie i stronie Wydarzenia, wyszukiwarce, koncie), żeby przed testami z nauczycielami — i później — liczyć, co robią użytkownicy i gdzie odpadają przed kontaktem z Organizatorem. Skrypt GA ładuje się dopiero po zgodzie na wspólnym pasku z Clarity (Consent Mode v2, domyślnie `denied`). Klucz `GA_MEASUREMENT_ID` jest osobny dla każdego środowiska; bez niego nic nie wychodzi.

Powód: Clarity (ADR-0011) pokazuje pojedyncze sesje, ale nie liczy lejków ani porównań; OpenTelemetry mierzy system, nie zachowanie. GA4 jest darmowy, ma lejki i eksplorację ścieżek bez własnej hurtowni, a użytkownik ma już usługę.

- Zdarzenia o Wydarzeniu niosą jego czytelne cechy (tytuł, Organizator, termin, cena, grupa wiekowa, liczba osób, szczególne potrzeby) — raporty czyta się bez dopasowywania id; stały `event_slug` i `catalog_version` pozwalają porównać dane mimo zmian mocków.
- `journey_id` łączy kolejne kroki wokół jednego Wydarzenia (pasek → kafelek → okno → strona → kontakt).
- Nie wysyłamy e-maili, nazw, treści wiadomości ani `user_id` (RODO, jak w ADR-0011); Google Signals wyłączone.
- Typowany `track()` jest jedynym miejscem wywołania gtag — zmiana dostawcy to zmiana jednego modułu.

## Considered Options

- **PostHog / Plausible / Umami** — odłożone: PostHog ma lepsze lejki i nagrania w jednym, ale dochodzi nowe konto i limity; Plausible i Umami liczą głównie odsłony. Przy zmianie wystarczy podmienić moduł `track()`.
- **Tylko Clarity** — odrzucone: bez lejków i porównań między grupami.
- **Same id Wydarzeń w zdarzeniach, cechy dopasowywane przy analizie** — odrzucone: mocki się zmieniają, a łączenie z eksportem utrudnia codzienne raporty.
- **Osobne zgody na Clarity i GA4** — odrzucone: dwa pytania na teście to szum; obie służą temu samemu.

## Consequences

- Każde nowe kliknięcie warte liczenia to nowa pozycja w unii zdarzeń i wymiar niestandardowy w usłudze GA4 (limit 50 wymiarów na zdarzenie w wersji darmowej).
- Testy e2e blokują żądania zewnętrzne; sprawdzają, że bez zgody nie ma żądań do Google.
- `special_needs` wymaga pola w liście Terminów — dziś wysyła je tylko MSW.
