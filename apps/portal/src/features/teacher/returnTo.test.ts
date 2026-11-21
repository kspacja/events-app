import { describe, expect, it } from 'vitest';
import { safeReturnTo, withReturn } from './returnTo';

describe('safeReturnTo', () => {
  it('keeps a path on this site', () => {
    expect(safeReturnTo('/wydarzenie/concert?termin=1')).toBe('/wydarzenie/concert?termin=1');
  });

  it.each([undefined, '', 'https://example.com', '//example.com', '/\\example.com', '/logowanie?powrot=%2Fkonto', '/logowanie/link'])('falls back to the account for %s', (value) => {
    expect(safeReturnTo(value)).toBe('/konto');
  });
});

describe('withReturn', () => {
  it('adds the return path unless it is the account itself', () => {
    expect(withReturn('/logowanie', '/wydarzenie/concert')).toBe('/logowanie?powrot=%2Fwydarzenie%2Fconcert');
    expect(withReturn('/logowanie', '/konto')).toBe('/logowanie');
  });
});
