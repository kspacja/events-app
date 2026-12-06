# Konfiguracja GA4 dla portalu

Co ustawić w usłudze Google Analytics 4 i na Vercelu, żeby zdarzenia z portalu (ADR-0014, `docs/plans/stages/analityka-ga4.md`) dały się czytać w raportach. Kolejność ma znaczenie: wymiary niestandardowe działają tylko od chwili ich założenia, wstecz nie.

## 1. Klucze na Vercelu

Project → Settings → Environment Variables:

| Zmienna | Środowisko | Wartość |
| --- | --- | --- |
| `GA_MEASUREMENT_ID` | Preview (gałąź `demo`, mocki) | `G-…` strumienia testowego |
| `GA_MEASUREMENT_ID` | Production | `G-…` strumienia produkcji (albo pusto, dopóki produkcja nie ma ruchu) |

Po zapisaniu zrób redeploy. Lokalnie zmienna jest pusta, więc nic nie wychodzi.

## 2. Usługa i strumień

- Administracja → Ustawienia danych → Przechowywanie danych: **14 miesięcy**.
- Administracja → Ustawienia danych → Zbieranie danych: **Google Signals wyłączone**.
- Strumień danych → Pomiar zaawansowany:
  - **Wyświetlenia stron: wyłącz całe.** Portal wysyła `page_view` sam, także przy pierwszym wejściu (z `data_source`). Włączone dokłada drugą odsłonę na starcie, bez `data_source` i właściwości użytkownika (widać to w żądaniach z produkcji 2026-12-06), a z historią przeglądania także przy każdej zmianie filtra.
  - **Wyszukiwanie w witrynie: wyłącz**. Portal wysyła własne `search` z liczbą wyników.
  - **Interakcje z formularzami: wyłącz**. To szum przy polach filtrów i logowania.
  - Kliknięcia linków wychodzących zostaw: liczą wyjścia do Google Maps.

## 3. Wymiary i dane niestandardowe

Punkty 3 i 4 zakłada skrypt `apps/portal/scripts/ga4-setup.mjs` (Admin API; token z [OAuth Playground](https://developers.google.com/oauthplayground), zakres `analytics.edit`): `GA_ADMIN_TOKEN=… node apps/portal/scripts/ga4-setup.mjs <numer usługi>` pokazuje braki, z `--apply` je zakłada. Nazwy w skrypcie są bez dwukropków i nawiasów. Ręcznie:

Administracja → Definicje niestandardowe → Utwórz wymiar niestandardowy. Nazwa wymiaru może być polska, parametr musi być dokładnie taki jak w tabeli.

**Zakres: zdarzenie**

| Parametr | Proponowana nazwa |
| --- | --- |
| `event_slug` | Wydarzenie: id |
| `event_title` | Wydarzenie: tytuł |
| `organizer_name` | Wydarzenie: Organizator |
| `occurrence_start` | Wydarzenie: termin |
| `price` | Wydarzenie: cena |
| `age_groups` | Wydarzenie: grupa wiekowa |
| `group_sizes` | Wydarzenie: liczba osób |
| `special_needs` | Wydarzenie: szczególne potrzeby |
| `source` | Miejsce kliknięcia |
| `entry_point` | Ścieżka: początek |
| `journey_id` | Ścieżka: id |
| `data_source` | Źródło danych |
| `direction` | Miesiąc: kierunek |
| `via` | Miesiąc: skąd |
| `filter` | Filtr |
| `value` | Filtr: wartość |
| `action` | Filtr: akcja |
| `method` | Metoda |
| `reason` | Powód logowania |
| `kind` | Rodzaj (podpowiedź w wyszukiwarce albo powiadomienie; czytaj razem z nazwą zdarzenia) |
| `place` | Mapa: gdzie otwarta |
| `fold` | Sekcja strony |
| `fields_changed` | Profil: zmienione pola |
| `search_term` | Fraza wyszukiwania |

**Zakres: użytkownik**

| Właściwość | Proponowana nazwa |
| --- | --- |
| `signed_in` | Zalogowany |
| `catalog_version` | Wersja mocków |
| `test_participant` | Uczestnik testu |

**Dane niestandardowe (zakres: zdarzenie, jednostka: standardowa)**

| Parametr | Proponowana nazwa |
| --- | --- |
| `price_from` | Cena od (zł) |
| `journey_step` | Krok ścieżki |
| `results_count` | Liczba wyników |
| `message_length` | Długość wiadomości |
| `hidden_count` | Ukryte w dniu |
| `radius_km` | Zasięg (km; −1 = cała Polska) |
| `photo_index` | Galeria: numer zdjęcia |
| `unread` | Rozmowa: nieprzeczytane |
| `count` | Powiadomienia: nieprzeczytane |

To 24 wymiary zdarzeń z 50, 3 z 25 dla użytkownika i 9 danych z 50 w wersji darmowej.

## 4. Zdarzenia kluczowe

Administracja → Zdarzenia kluczowe → Nowe zdarzenie kluczowe (albo przełącznik przy zdarzeniu, gdy już przyszło): **`directions_click`**, **`message_sent`**, **`save_event`**, **`sign_up`**. `contact_click` nie jest kluczowe: prawie dubluje `message_sent`, a odpadanie w formularzu widać w lejku. Trasa do Miejsca to sygnał planowania wyjścia, także bez konta.

## 5. Nasz ruch poza raportami

- Linki z `?wewnetrzny=1` oznaczają całą sesję w karcie jako `traffic_type=internal`.
- Administracja → Filtry danych → „Ruch wewnętrzny”: najpierw stan **Testowanie** (raporty pokazują wymiar „Nazwa filtra testowego”), po sprawdzeniu **Aktywny**. Aktywny filtr usuwa ten ruch na zawsze.
- `?ga_debug=1` włącza DebugView (Administracja → DebugView). Ten ruch i tak nie trafia do raportów standardowych.

## 6. Raporty do testów

Eksploruj → nowe eksploracje:

1. **Lejek Wydarzenia** (Eksploracja ścieżki do konwersji, lejek otwarty): `event_hover` → `event_details_open` → `learn_more_click` → `contact_click` → `message_sent`. Podział: `entry_point`, `Zalogowany`.
2. **Ścieżka** (Eksploracja ścieżki): punkt startowy `event_details_open`, kolejne kroki po nazwach zdarzeń. Widać, ile osób z okna wchodzi na stronę, zapisuje, kontaktuje się.
3. **Co oglądają** (Dowolna forma): wiersze `Wydarzenie: tytuł`, kolumny `Miejsce kliknięcia`, wartości liczba zdarzeń `event_details_open`. Filtr `Wersja mocków` = bieżąca, żeby nie mieszać danych sprzed zmiany mocków.
4. **Jedna osoba z testu** (Eksploracja użytkownika albo Dowolna forma z filtrem `Uczestnik testu` = `P03`): wiersze `Ścieżka: id`, `Krok ścieżki`, nazwa zdarzenia. Nagranie tej samej osoby znajdziesz w Clarity po tagu `test_participant`.

## 7. Linki dla uczestników testów

`https://<adres demo>/?uczestnik=P01` — `P01`, `P02`… (litery, cyfry, `-`, `_`, do 20 znaków). Uczestnik musi kliknąć „Zgadzam się” na pasku; bez zgody nic nie jest wysyłane ani nagrywane. Do sprawdzenia przed testem: `https://<adres demo>/?uczestnik=TEST&ga_debug=1&wewnetrzny=1` i podgląd w DebugView.
