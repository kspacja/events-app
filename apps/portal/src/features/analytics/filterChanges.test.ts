import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { saveConsent } from './consent';
import { filterChanges, trackFilterChanges } from './filterChanges';

const sent: unknown[][] = [];

beforeEach(() => {
  window.gtag = (...args: unknown[]) => void sent.push(args);
  saveConsent('granted');
});

afterEach(() => {
  sent.length = 0;
  delete window.gtag;
  localStorage.clear();
});

describe('filterChanges', () => {
  it('lists added and removed options, the place left out', () => {
    expect(filterChanges({ wiek: ['1-3'], miejscowosc: ['1'] }, { wiek: ['4-6'], grupa: ['do-30'], miejscowosc: ['2'] })).toEqual([
      { filter: 'wiek', value: '4-6', action: 'add' },
      { filter: 'wiek', value: '1-3', action: 'remove' },
      { filter: 'grupa', value: 'do-30', action: 'add' },
    ]);
  });
});

describe('trackFilterChanges', () => {
  it('sends one filters_clear for the clear button, however many options go', () => {
    trackFilterChanges({ wiek: ['1-3'], grupa: ['do-30'] }, {}, true);
    trackFilterChanges({ wiek: ['1-3'] }, {}, true);

    expect(sent).toEqual([
      ['event', 'filters_clear', {}],
      ['event', 'filters_clear', {}],
    ]);
  });

  it('sends each unticked option as filter_change, even the last one', () => {
    trackFilterChanges({ wiek: ['1-3', '4-6'] }, {});

    expect(sent).toEqual([
      ['event', 'filter_change', { filter: 'wiek', value: '1-3', action: 'remove' }],
      ['event', 'filter_change', { filter: 'wiek', value: '4-6', action: 'remove' }],
    ]);
  });

  it('sends a new radius as locality_change', () => {
    trackFilterChanges({ zasieg: ['25'] }, { zasieg: ['50'] });

    expect(sent).toEqual([['event', 'locality_change', { radius_km: 50, method: 'radius' }]]);
  });
});
