// Creates the portal's GA4 custom dimensions, metrics and key events (docs/analityka-ga4-konfiguracja.md, points 3–4).
// Usage: GA_ADMIN_TOKEN=… node scripts/ga4-setup.mjs <property id> [--apply]
// Without --apply it only lists what is missing. Existing parameters are left as they are.

const API = 'https://analyticsadmin.googleapis.com/v1beta';

const EVENT_DIMENSIONS = [
  // Not event_id: gtag reserves it for deduplication and sends it as evnid
  ['event_slug', 'Wydarzenie id'],
  ['event_title', 'Wydarzenie tytuł'],
  ['organizer_name', 'Wydarzenie Organizator'],
  ['occurrence_start', 'Wydarzenie termin'],
  ['price', 'Wydarzenie cena'],
  ['age_groups', 'Wydarzenie grupa wiekowa'],
  ['group_sizes', 'Wydarzenie liczba osób'],
  ['special_needs', 'Wydarzenie szczególne potrzeby'],
  ['source', 'Miejsce kliknięcia'],
  ['entry_point', 'Ścieżka początek'],
  ['journey_id', 'Ścieżka id'],
  ['data_source', 'Źródło danych'],
  ['direction', 'Miesiąc kierunek'],
  ['via', 'Miesiąc skąd'],
  ['filter', 'Filtr'],
  ['value', 'Filtr wartość'],
  ['action', 'Filtr akcja'],
  ['method', 'Metoda'],
  ['reason', 'Powód logowania'],
  ['kind', 'Rodzaj', 'Podpowiedź w wyszukiwarce albo powiadomienie; czytaj razem z nazwą zdarzenia'],
  ['place', 'Mapa gdzie otwarta'],
  ['fold', 'Sekcja strony'],
  ['fields_changed', 'Profil zmienione pola'],
  ['search_term', 'Fraza wyszukiwania'],
];

const USER_DIMENSIONS = [
  ['signed_in', 'Zalogowany'],
  ['catalog_version', 'Wersja mocków'],
  ['test_participant', 'Uczestnik testu'],
];

const METRICS = [
  ['price_from', 'Cena od zł'],
  ['journey_step', 'Krok ścieżki'],
  ['results_count', 'Liczba wyników'],
  ['message_length', 'Długość wiadomości'],
  ['hidden_count', 'Ukryte w dniu'],
  ['radius_km', 'Zasięg km', '-1 oznacza całą Polskę'],
  ['photo_index', 'Galeria numer zdjęcia'],
  ['unread', 'Rozmowa nieprzeczytane'],
  ['count', 'Powiadomienia nieprzeczytane'],
];

const KEY_EVENTS = ['directions_click', 'message_sent', 'save_event', 'sign_up'];

const [property, flag] = process.argv.slice(2);
const token = process.env.GA_ADMIN_TOKEN;
const apply = flag === '--apply';
if (!/^\d+$/.test(property ?? '') || !token) {
  console.error('Usage: GA_ADMIN_TOKEN=… node scripts/ga4-setup.mjs <numeric property id> [--apply]');
  process.exit(1);
}
const base = `${API}/properties/${property}`;

async function call(method, path, body) {
  const response = await fetch(`${base}/${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`${method} ${path}: ${response.status} ${json.error?.message ?? ''}`);
  return json;
}

async function list(path, field) {
  const items = [];
  let pageToken = '';
  do {
    const page = await call('GET', `${path}?pageSize=200${pageToken ? `&pageToken=${pageToken}` : ''}`);
    items.push(...(page[field] ?? []));
    pageToken = page.nextPageToken ?? '';
  } while (pageToken);
  return items;
}

// GA may refuse letters outside ASCII in a display name; then the plain form goes
const plain = (name) => name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').replace(/Ł/g, 'L');

async function create(path, body) {
  try {
    return await call('POST', path, body);
  } catch (error) {
    if (!/display ?name/i.test(String(error.message)) || plain(body.displayName) === body.displayName) throw error;
    return call('POST', path, { ...body, displayName: plain(body.displayName) });
  }
}

const dimensions = await list('customDimensions', 'customDimensions');
const metrics = await list('customMetrics', 'customMetrics');
const keyEvents = await list('keyEvents', 'keyEvents');
const hasDimension = (param, scope) => dimensions.some((d) => d.parameterName === param && d.scope === scope);

const todo = [
  ...EVENT_DIMENSIONS.filter(([param]) => !hasDimension(param, 'EVENT')).map(([parameterName, displayName, description]) => [
    'customDimensions',
    { parameterName, displayName, description, scope: 'EVENT' },
  ]),
  ...USER_DIMENSIONS.filter(([param]) => !hasDimension(param, 'USER')).map(([parameterName, displayName]) => [
    'customDimensions',
    { parameterName, displayName, scope: 'USER' },
  ]),
  ...METRICS.filter(([param]) => !metrics.some((m) => m.parameterName === param)).map(([parameterName, displayName, description]) => [
    'customMetrics',
    { parameterName, displayName, description, scope: 'EVENT', measurementUnit: 'STANDARD' },
  ]),
  ...KEY_EVENTS.filter((name) => !keyEvents.some((k) => k.eventName === name)).map((eventName) => [
    'keyEvents',
    { eventName, countingMethod: 'ONCE_PER_EVENT' },
  ]),
];

console.log(`Usługa ${property}: jest ${dimensions.length} wymiarów, ${metrics.length} danych, ${keyEvents.length} zdarzeń kluczowych.`);
if (todo.length === 0) {
  console.log('Wszystko już jest.');
  process.exit(0);
}
for (const [path, body] of todo) {
  const label = `${path}: ${body.parameterName ?? body.eventName}${body.displayName ? ` → ${body.displayName}` : ''}`;
  if (!apply) {
    console.log(`brakuje  ${label}`);
    continue;
  }
  try {
    const created = await create(path, body);
    console.log(`dodane   ${label}${created.displayName && created.displayName !== body.displayName ? ` (jako ${created.displayName})` : ''}`);
  } catch (error) {
    console.log(`BŁĄD     ${label}: ${error.message}`);
  }
}
if (!apply) console.log(`\n${todo.length} do dodania. Uruchom z --apply, żeby je założyć.`);
