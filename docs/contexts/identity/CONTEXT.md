# Tożsamość

Kto korzysta z systemu i w jakiej roli. Każda rola to osobne konto.

## Language

**Odbiorca** (`Attendee`):
Osoba szukająca dla siebie wydarzeń na portalu; ma konto Odbiorcy.
_Avoid_: użytkownik, klient, user

**Gość** (`Guest`):
Odbiorca bez konta, rozpoznawany po urządzeniu; może dawać Reakcje, które przechodzą na jego konto, gdy je założy.
_Avoid_: anonim, niezalogowany użytkownik

**Nauczyciel** (`Teacher`):
Ktoś, kto szuka wydarzeń dla grupy dzieci na stronach dla szkół — nauczyciel, szkoła, placówka oświatowa albo fundacja; ma konto Nauczyciela (nazwa i e-mail, logowanie linkiem z e-maila), zapisuje Wydarzenia i pisze do Organizatorów. Konto oddzielne od konta Odbiorcy.
_Avoid_: użytkownik, szkoła, klient

**Wątek** (`Conversation`):
Wymiana wiadomości Nauczyciela z Organizatorem w sprawie jednego Wydarzenia.
_Avoid_: czat, rozmowa, ticket

**Zapisane** (`SavedEvent`):
Wydarzenie, które Nauczyciel zachował na swoim koncie, żeby do niego wrócić i dostawać powiadomienia o zmianach dostępności jego Terminów.
_Avoid_: ulubione, zakładki

**Organizator** (`Organizer`):
Konto, z którego dodaje się Wydarzenia i nimi zarządza; oddzielne od konta Odbiorcy, nawet jeśli należy do tej samej osoby. Rejestracja jest otwarta — moderowane są Wydarzenia, nie konta.
_Avoid_: użytkownik, wystawca, partner

**Moderator** (`Moderator`):
Konto dopuszczające Wydarzenia do publikacji; powstaje wyłącznie z zaproszenia, nie przez rejestrację.
_Avoid_: admin, użytkownik
