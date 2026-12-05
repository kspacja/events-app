import { describe, expect, it } from 'vitest';
import { occurrenceListingSchema } from '@events/contract/listing';
import { addDays, localDayOf, mondayOf } from '@events/time';
import { server, TEST_EVENTS_API_URL } from '@/test/mockServer';
import { SAMPLE_LOCALITIES } from '@events/repo';
import { occurrencesHandler } from './handlers';

const OCCURRENCES_URL = `${TEST_EVENTS_API_URL}/occurrences`;

const firstMonday = mondayOf(localDayOf(new Date('2026-10-07T12:00:00+02:00')));

// Sunday 01:30 belongs to Saturday's event day
const LATE_NIGHT = occurrenceListingSchema.parse({
  occurrenceId: 'late-2030-01-06',
  startsAt: '2030-01-06T01:30:00+01:00',
  price: null,
  event: { id: 'late', title: 'Late', categories: [{ slug: 'comedy', label: 'Komedia' }], forSchools: false },
  venue: { name: 'Club', address: 'ul. Testowa 1', city: 'Kraków', lat: 50, lng: 19 },
});

describe('occurrencesHandler', () => {
  async function call(query: string) {
    const response = await fetch(`${OCCURRENCES_URL}${query}`);
    return { status: response.status, body: (await response.json()) as unknown };
  }

  it('rejects a 32-day range', async () => {
    const result = await call(
      `?from=${firstMonday}&to=${addDays(firstMonday, 31)}`,
    );
    expect(result.status).toBe(400);
    expect(result.body).toEqual({ error: 'The range must not exceed 31 days.' });
  });

  it('accepts a 31-day range', async () => {
    const result = await call(
      `?from=${firstMonday}&to=${addDays(firstMonday, 30)}`,
    );
    expect(result.status).toBe(200);
  });

  it.each([
    ['', 'Query parameters "from" and "to" are required.'],
    ['?from=2030-02-30&to=2030-03-01', 'Parameters "from" and "to" must be YYYY-MM-DD dates.'],
    ['?from=2030-03-02&to=2030-03-01', '"from" must not be after "to".'],
  ])('rejects %s with a clear error', async (query, error) => {
    const result = await call(query);
    expect(result.status).toBe(400);
    expect(result.body).toEqual({ error });
  });

  it('serves an occurrence after midnight on the previous event day', async () => {
    server.use(occurrencesHandler(TEST_EVENTS_API_URL, () => [LATE_NIGHT]));

    expect((await call('?from=2030-01-05&to=2030-01-05')).body).toEqual({ occurrences: [LATE_NIGHT] });
    expect((await call('?from=2030-01-06&to=2030-01-06')).body).toEqual({ occurrences: [] });
  });

  it('keeps events for schools out of the general programme and serves them only on request', async () => {
    const schoolListing = occurrenceListingSchema.parse({
      ...LATE_NIGHT,
      occurrenceId: 'class-2030-01-05',
      event: { ...LATE_NIGHT.event, forSchools: true },
    });
    server.use(occurrencesHandler(TEST_EVENTS_API_URL, () => [LATE_NIGHT, schoolListing]));

    expect((await call('?from=2030-01-05&to=2030-01-05')).body).toEqual({ occurrences: [LATE_NIGHT] });
    expect((await call('?from=2030-01-05&to=2030-01-05&forSchools=false')).body).toEqual({ occurrences: [LATE_NIGHT] });
    expect((await call('?from=2030-01-05&to=2030-01-05&forSchools=true')).body).toEqual({ occurrences: [schoolListing] });
  });

  it('reads the first forSchools when the parameter repeats, like the API', async () => {
    const schoolListing = occurrenceListingSchema.parse({ ...LATE_NIGHT, event: { ...LATE_NIGHT.event, forSchools: true } });
    server.use(occurrencesHandler(TEST_EVENTS_API_URL, () => [schoolListing]));

    expect((await call('?from=2030-01-05&to=2030-01-05&forSchools=true&forSchools=false')).body).toEqual({
      occurrences: [schoolListing],
    });
  });

  it('narrows school listings by price band, read from the listing itself', async () => {
    const school = (id: string, price: unknown) =>
      occurrenceListingSchema.parse({ ...LATE_NIGHT, occurrenceId: id, price, event: { ...LATE_NIGHT.event, id, forSchools: true } });
    const free = school('free', { kind: 'free' });
    const cheap = school('cheap', { kind: 'paid', from: 15, to: null, currency: 'PLN' });
    const dear = school('dear', { kind: 'paid', from: 40, to: null, currency: 'PLN' });
    server.use(occurrencesHandler(TEST_EVENTS_API_URL, () => [free, cheap, dear]));

    expect((await call('?from=2030-01-05&to=2030-01-05&forSchools=true&cena=bezplatne,ponad-30')).body).toEqual({
      occurrences: [free, dear],
    });
  });

  it('adds the school traits to the listing in the contract shape', async () => {
    const listing = occurrenceListingSchema.parse({ ...LATE_NIGHT, event: { ...LATE_NIGHT.event, forSchools: true } });
    const traits = { wiek: ['1-3'], przedmiot: ['muzyka'], grupa: ['do-30'], rodzaj: ['cykliczne'] };
    server.use(occurrencesHandler(TEST_EVENTS_API_URL, () => [listing], { [listing.event.id]: traits }));

    const { body } = await call('?from=2030-01-05&to=2030-01-05&forSchools=true');

    expect((body as { occurrences: Array<{ event: unknown }> }).occurrences[0].event).toMatchObject({
      school: { ages: ['1-3'], subjects: ['muzyka'], groupSizes: ['do-30'], kinds: ['cykliczne'] },
    });
  });

  it('narrows school listings to those suited to special needs', async () => {
    const school = (id: string) =>
      occurrenceListingSchema.parse({ ...LATE_NIGHT, occurrenceId: id, event: { ...LATE_NIGHT.event, id, forSchools: true } });
    const suited = school('suited');
    const other = school('other');
    server.use(occurrencesHandler(TEST_EVENTS_API_URL, () => [suited, other], {}, undefined, {}, new Set(['suited'])));

    expect((await call('?from=2030-01-05&to=2030-01-05&forSchools=true&potrzeby=szczegolne')).body).toEqual({
      occurrences: [{ ...suited, event: { ...suited.event, specialNeeds: true } }],
    });
  });

  describe('Miejscowość and Zasięg', () => {
    const at = (id: string, city: string, lat: number, lng: number) =>
      occurrenceListingSchema.parse({ ...LATE_NIGHT, occurrenceId: id, venue: { ...LATE_NIGHT.venue, city, lat, lng } });
    // Wrocław's centre is 51.108, 17.039; its edge is a few km out, Kobierzyce about 15 km, Sobótka about 32 km
    const EDGE = at('edge', 'Wrocław', 51.15, 16.95);
    const KOBIERZYCE = at('kobierzyce', 'Kobierzyce', 50.9705, 16.9312);
    const SOBOTKA = at('sobotka', 'Sobótka', 50.8985, 16.744);
    const placeData = {
      localities: SAMPLE_LOCALITIES,
      venueLocalities: { Wrocław: '0986283', Kobierzyce: '0875425', Sobótka: '0987294' },
    };
    const ids = (body: unknown) => (body as { occurrences: Array<{ occurrenceId: string }> }).occurrences.map(({ occurrenceId }) => occurrenceId);

    it.each([
      ['0', ['edge']],
      ['10', ['edge']],
      ['25', ['edge', 'kobierzyce']],
      ['50', ['edge', 'kobierzyce', 'sobotka']],
    ])('keeps venues within %s km of Wrocław (0 = Wrocław itself)', async (radius, expected) => {
      server.use(occurrencesHandler(TEST_EVENTS_API_URL, () => [EDGE, KOBIERZYCE, SOBOTKA], {}, placeData));
      const result = await call(`?from=2030-01-05&to=2030-01-05&miejscowosc=0986283&zasieg=${radius}`);
      expect(ids(result.body)).toEqual(expected);
    });

    it('serves nothing for a Miejscowość it does not know', async () => {
      server.use(occurrencesHandler(TEST_EVENTS_API_URL, () => [EDGE], {}, placeData));
      expect(ids((await call('?from=2030-01-05&to=2030-01-05&miejscowosc=0000001')).body)).toEqual([]);
    });
  });
});
