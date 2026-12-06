import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { eventIdSchema, occurrenceIdSchema, type OccurrenceListing } from '@events/contract/listing';
import { saveConsent } from './consent';
import { eventParamsOf } from './eventParams';
import { handOffJourney } from './journey';
import { track, trackEvent } from './track';

const LISTING: OccurrenceListing = {
  occurrenceId: occurrenceIdSchema.parse('wro-school-museum-2026-12-09'),
  startsAt: '2026-12-09T09:00:00+01:00',
  price: { kind: 'paid', from: 12, to: null, currency: 'PLN', per: 'person' },
  event: {
    id: eventIdSchema.parse('wro-school-museum'),
    title: 'Lekcja muzealna: sztuka średniowiecza',
    categories: [{ slug: 'art', label: 'Sztuka' }],
    forSchools: true,
    school: { ages: ['1-3', 'przedszkole'], subjects: [], groupSizes: ['do-30'], kinds: [] },
    organizer: { slug: 'muzeum-sztuki-dawnej', name: 'Muzeum Sztuki Dawnej' },
    specialNeeds: true,
  },
  venue: { name: 'Muzeum Narodowe', address: 'pl. Powstańców Warszawy 5', city: 'Wrocław', lat: 51.11, lng: 17.05 },
};

const sent: unknown[][] = [];

beforeEach(() => {
  window.gtag = (...args: unknown[]) => void sent.push(args);
});

afterEach(() => {
  sent.length = 0;
  delete window.gtag;
  localStorage.clear();
  sessionStorage.clear();
});

describe('eventParamsOf', () => {
  it('describes the event in readable words, in the filters order', () => {
    expect(eventParamsOf(LISTING)).toEqual({
      event_slug: 'wro-school-museum',
      occurrence_start: '2026-12-09 09:00',
      event_title: 'Lekcja muzealna: sztuka średniowiecza',
      organizer_name: 'Muzeum Sztuki Dawnej',
      price: '12 zł / os.',
      price_from: 12,
      age_groups: 'Przedszkole, Klasy 1–3',
      group_sizes: 'do 30 osób',
      special_needs: 'tak',
    });
  });

  it('says "brak danych" where the listing has nothing, as from the real API', () => {
    const event = { ...LISTING.event, organizer: undefined, school: undefined, specialNeeds: undefined };
    expect(eventParamsOf({ ...LISTING, price: null, event })).toMatchObject({
      organizer_name: 'brak danych',
      price: 'brak danych',
      age_groups: 'brak danych',
      group_sizes: 'brak danych',
      special_needs: 'brak danych',
    });
  });
});

describe('track', () => {
  it('sends nothing before a yes', () => {
    track('filters_clear', {});
    expect(trackEvent('event_hover', eventParamsOf(LISTING), {}, 'bar')).toBe(false);

    expect(sent).toEqual([]);
  });

  it('sends a site event with its parameters after a yes', () => {
    saveConsent('granted');
    track('month_change', { direction: 'next', via: 'arrows' });

    expect(sent).toEqual([['event', 'month_change', { direction: 'next', via: 'arrows' }]]);
  });

  it('numbers the steps of one journey and keeps where it started', () => {
    saveConsent('granted');
    trackEvent('event_hover', eventParamsOf(LISTING), {}, 'bar');
    trackEvent('event_details_open', eventParamsOf(LISTING), { source: 'frame' });
    trackEvent('save_event', eventParamsOf(LISTING), { source: 'dialog' });

    const steps = sent.map(([, , params]) => params as Record<string, unknown>);
    expect(steps.map(({ journey_step }) => journey_step)).toEqual([1, 2, 3]);
    expect(new Set(steps.map(({ journey_id }) => journey_id)).size).toBe(1);
    expect(steps.map(({ entry_point }) => entry_point)).toEqual(['bar', 'bar', 'bar']);
    expect(steps[1]).toMatchObject({ source: 'frame', event_title: LISTING.event.title });
  });

  it('starts another event its own journey at its source', () => {
    saveConsent('granted');
    trackEvent('event_details_open', eventParamsOf(LISTING), { source: 'search' });
    trackEvent('event_details_open', { ...eventParamsOf(LISTING), event_slug: 'other' }, { source: 'map' });

    const [first, second] = sent.map(([, , params]) => params as Record<string, unknown>);
    expect(first).toMatchObject({ entry_point: 'search', journey_step: 1 });
    expect(second).toMatchObject({ entry_point: 'map', journey_step: 1 });
    expect(first.journey_id).not.toBe(second.journey_id);
  });

  it('carries the journey onto the event page after a click in the month, and starts a new one from a link', () => {
    saveConsent('granted');
    trackEvent('event_details_open', eventParamsOf(LISTING), { source: 'bar' });
    handOffJourney(LISTING.event.id);
    trackEvent('event_page_open', eventParamsOf(LISTING), {}, 'link');
    trackEvent('event_page_open', eventParamsOf(LISTING), {}, 'link');

    const [dialog, handedOver, fromLink] = sent.map(([, , params]) => params as Record<string, unknown>);
    expect(handedOver).toMatchObject({ journey_id: dialog.journey_id, journey_step: 2, entry_point: 'bar' });
    expect(fromLink).toMatchObject({ journey_step: 1, entry_point: 'link' });
    expect(fromLink.journey_id).not.toBe(dialog.journey_id);
  });
});
