import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { eventIdSchema, occurrenceIdSchema, type OccurrenceListing } from '@events/contract/listing';
import { saveConsent } from './consent';
import { trackPageView } from './track';
import { HOVER_DELAY_MS, useHoverTracking } from './useHoverTracking';

const LISTING: OccurrenceListing = {
  occurrenceId: occurrenceIdSchema.parse('wro-hover-test-2026-12-09'),
  startsAt: '2026-12-09T09:00:00+01:00',
  price: { kind: 'paid', from: 12, to: null, currency: 'PLN', per: 'person' },
  event: {
    id: eventIdSchema.parse('wro-hover-test'),
    title: 'Lekcja muzealna: sztuka średniowiecza',
    categories: [{ slug: 'art', label: 'Sztuka' }],
    forSchools: true,
    school: { ages: ['1-3', 'przedszkole'], subjects: [], groupSizes: ['do-30'], kinds: [] },
    organizer: { slug: 'muzeum-sztuki-dawnej', name: 'Muzeum Sztuki Dawnej' },
    specialNeeds: true,
  },
  venue: { name: 'Muzeum Narodowe', address: 'pl. Powstańców Warszawy 5', city: 'Wrocław', lat: 51.11, lng: 17.05 },
};

const hovers: unknown[][] = [];

beforeEach(() => {
  vi.useFakeTimers();
  window.gtag = (...args: unknown[]) => void (args[1] === 'event_hover' && hovers.push(args));
});

afterEach(() => {
  vi.useRealTimers();
  hovers.length = 0;
  delete window.gtag;
  localStorage.clear();
  sessionStorage.clear();
});

function restOnBar() {
  const { result } = renderHook(() => useHoverTracking(LISTING));
  result.current.start();
  vi.advanceTimersByTime(HOVER_DELAY_MS);
}

describe('useHoverTracking', () => {
  it('still counts a bar hovered before the yes once the yes comes', () => {
    restOnBar();
    saveConsent('granted');
    restOnBar();

    expect(hovers).toHaveLength(1);
  });

  it('counts the same bar once per page view, again after coming back', () => {
    saveConsent('granted');
    trackPageView();
    restOnBar();
    restOnBar();
    trackPageView();
    restOnBar();

    expect(hovers).toHaveLength(2);
  });
});
