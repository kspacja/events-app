# Analityka GA4 przed testami z użytkownikami

**Cel:** przed testami z nauczycielami na mockach wiemy, co robią w portalu: które Wydarzenia oglądają, jaką drogą do nich dochodzą, gdzie odpadają przed kontaktem. Clarity pokazuje, jak to robią; GA4 liczy, co robią.

**Zależy od:** etapów 3.9–3.13 (miesiąc, okno i strona Wydarzenia, wyszukiwarka, konto) i 1.5 (pasek zgody Clarity). Tylko portal; Studio nie.

## Decyzje (podjęte 2026-12-06)

- GA4 działa wszędzie, gdzie jest `GA_MEASUREMENT_ID`; Preview (`demo`, mocki) i Production mają osobne klucze, lokalnie bez klucza nic nie wychodzi. Clarity zostaje tylko na mockach. Każde zdarzenie niesie `data_source` (`mocks` / `api`).
- Jeden pasek zgody dla Clarity i GA4. Consent Mode v2: domyślnie wszystko `denied`; skrypt GA ładuje się dopiero po „Zgadzam się”. Odpowiedź zostaje w przeglądarce (ten sam klucz co dziś, więc kto już się zgodził, nie dostaje pytania drugi raz).
- Odsłona przy zmianie ścieżki (zmiana miesiąca to odsłona); zmiany samego query (filtry, `?wydarzenie=`) to zdarzenia. Automatyczne „page changes” GA wyłączone.
- Typowany `track()`: unia nazw zdarzeń z parametrami; bez zgody nic nie robi.
- Parametry Wydarzenia przy każdym zdarzeniu o nim: `event_slug` (stały slug, nie id Terminu; nie `event_id`, bo gtag rezerwuje tę nazwę do usuwania duplikatów i wysyła ją jako `evnid`), `occurrence_start` (`RRRR-MM-DD GG:MM`, Warszawa), `event_title` (do 100 znaków), `organizer_name`, `price` (tekst), `price_from` (liczba), `age_groups`, `group_sizes` (przedziały z Cech szkolnych), `special_needs` (`tak` / `nie` / `brak danych`). Tytuł i Organizator idą od razu, żeby raporty czytało się bez dopasowywania; `catalog_version` (stała w `packages/repo`, podbijana przy większej zmianie mocków) oddziela dane sprzed zmiany mocków.
- `special_needs` dochodzi do listy jako opcjonalne `event.specialNeeds` w kontrakcie; wysyła je tylko MSW, jak Cechy szkolne i Organizatora.
- Ścieżka wokół jednego Wydarzenia: pierwszy kontakt w sesji zakłada `journey_id` (w `sessionStorage`, osobno dla każdego Wydarzenia); kolejne zdarzenia o nim niosą `journey_id`, `journey_step` i `entry_point`. W GA4: lejek `event_hover` → `event_details_open` → `learn_more_click` → `contact_click`, eksploracja ścieżki, pojedyncza ścieżka po `journey_id`.
- `event_hover` po 600 ms nad paskiem, raz na Wydarzenie w odsłonie; minione Wydarzenia (bez kafelka) pomijane.
- Właściwości użytkownika: `signed_in`, `catalog_version`, `test_participant` (z `?uczestnik=`), `traffic_type=internal` (z `?wewnetrzny=1`); `?ga_debug=1` włącza DebugView.
- Prywatność: bez e-maili, nazw, treści wiadomości, adresów i `user_id`. W `search_term` ciągi jak e-mail albo telefon zastępujemy `[usunięte]`; z wiadomości tylko długość, z profilu tylko nazwy zmienionych pól. Google Signals i personalizacja reklam wyłączone.
- Zapis Wydarzenia także w kafelku po najechaniu na pasek („frame”), tym samym `SaveButton` co w oknie.
- Zmiany przy implementacji (2026-12-06): mapa Miejsca i linie komunikacji na stronie Wydarzenia nie mają kliknięcia „otwórz”, więc zamiast `venue_map_open`, `transit_lines_open` i `faq_open` jest `fold_open` (sekcje zwijane: praktyczne, dostępność, FAQ); klik w podobne Wydarzenie to `event_details_open` ze `source: similar`; doszły `event_page_open` i `video_open`.
- Po przeglądzie (2026-12-06): moduł zgody i analityki to jeden `features/analytics` (nie osobny `features/consent`). `filters_clear` to przycisk „Wyczyść”; odznaczenie opcji, także ostatniej, to `filter_change`. `contact_click` tylko zalogowanym (niezalogowany daje samo `auth_dialog_open`). `saved_event_open` przy każdym otwarciu z pulpitu, z pełnymi parametrami; nadchodzące otwierają też okno (`event_details_open`, `source: dashboard`). `message_sent` niesie `source`. `map_open` ma `place`, `radius_km: -1` to cała Polska. `event_page_open` kontynuuje ścieżkę tylko po kliknięciu „Więcej informacji” albo tytułu w oknie.
- Sprawdzenie na produkcji (2026-12-06): gtag nie przenosił parametrów z `config` (`data_source`, `debug_mode`, `traffic_type`) do zdarzeń, więc każde zdarzenie niesie je samo. Pomiar zaawansowany GA dokładał własny `page_view` na starcie, dlatego instrukcja każe wyłączyć wyświetlenia stron w całości.
- Zdarzenia kluczowe (2026-12-06): `directions_click` zamiast `contact_click`; kontakt i tak kończy się kluczowym `message_sent`, a trasa liczy zamiar wyjścia także bez konta.
- Logowanie na mockach: okno pokazuje ten sam przycisk demo co przy rejestracji („Otwórz link z e-maila”); nieznany adres zakłada konto z nazwą z części przed `@`.
- Konto demo (2026-12-06): krok logowania i rejestracji ma od razu ramkę „Wersja demo” z „Wejdź na konto demo”; loguje bez e-maila na „Nauczyciel demo” (`demo@wydarzenia.test`), zakładane w przeglądarce przy pierwszym użyciu (`sign_up` i `login` z `method: demo`).

## Zdarzenia

| Obszar | Zdarzenie | Parametry (poza Wydarzeniem i ścieżką) |
| --- | --- | --- |
| Kalendarz | `month_change` | `direction`, `via` |
| | `day_open` | `hidden_count` |
| | `map_open` | `place` |
| | `event_hover` | — |
| Filtry | `filter_change` | `filter`, `value`, `action` |
| | `filters_clear` | — |
| | `locality_change` | `radius_km`, `method` |
| Okno Wydarzenia | `event_details_open` | `source`: `bar` / `frame` / `drawer` / `search` / `similar` / `organizer_page` / `dashboard` / `link` |
| | `learn_more_click`, `directions_click` ★ | `source` |
| Strona Wydarzenia | `event_page_open` | — (ścieżka z miesiąca trwa dalej, link zaczyna nową) |
| | `gallery_open` | `photo_index` |
| | `video_open` | — |
| | `fold_open` | `fold`: `practical` / `accessibility` / `faq` |
| Wyszukiwarka | `search` | `search_term`, `results_count` |
| | `search_suggestion_click` | `kind` |
| Konto | `sign_up` ★, `login`, `logout` | `method` |
| | `auth_dialog_open` | `reason`: `save` / `contact` / `bar` |
| | `save_event` ★, `unsave_event` | `source`: `frame` / `dialog` / `event_page` / `dashboard` |
| Kontakt | `contact_click` | `source` |
| | `message_sent` ★ | `message_length`, `source` |
| Pulpit | `saved_event_open` | — |
| | `conversation_open` | `unread` |
| | `notifications_open` | `count` |
| | `notification_click` | `kind` |
| | `profile_save` | `fields_changed` |
| | `account_delete` | — |

★ — zdarzenia kluczowe w GA4.

## Kroki

A. Plik etapu, wiersz w roadmapie, ADR-0014.
B. Wspólny moduł zgody (`features/consent`), pasek dla Clarity i GA4, nowy tekst.
C. gtag po zgodzie, Consent Mode, odsłony przy zmianie ścieżki, `GA_MEASUREMENT_ID` w konfiguracji.
D. Typowany `track()`, parametry Wydarzenia, ścieżka, właściwości użytkownika, `special_needs` w kontrakcie i MSW, `catalog_version`.
E. Zdarzenia: kalendarz, filtry, Miejscowość, wyszukiwarka.
F. Zdarzenia: okno i strona Wydarzenia; zapis w kafelku.
G. Zdarzenia: konto, pulpit, kontakt; logowanie demo na mockach.
H. Parametry testowe, e2e (bez zgody brak żądań do Google, po zgodzie `page_view`), bramki, smoke test.
I. Instrukcja konfiguracji usługi GA4: wymiary niestandardowe, zdarzenia kluczowe, lejek i eksploracja ścieżki, filtr ruchu wewnętrznego.

## Kryterium ukończenia

Po zgodzie GA4 dostaje odsłony i wszystkie zdarzenia z tabeli z parametrami Wydarzenia i ścieżki (sprawdzone w DebugView); bez zgody nie wychodzi nic; bramki zielone, e2e przechodzą; instrukcja konfiguracji usługi gotowa.
