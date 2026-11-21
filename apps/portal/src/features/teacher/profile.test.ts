import { describe, expect, it } from 'vitest';
import { parseLines, schoolAddress, sharedLines } from './profile';

describe('schoolAddress', () => {
  it('joins the known parts', () => {
    expect(schoolAddress({ school: { street: 'ul. Szkolna 5', locality: { id: '0986283', name: 'Wrocław' } }, lines: [] })).toBe('ul. Szkolna 5, Wrocław');
    expect(schoolAddress({ school: { street: ' ', locality: { id: '0986283', name: 'Wrocław' } }, lines: [] })).toBe('Wrocław');
    expect(schoolAddress({ school: null, lines: [] })).toBeNull();
  });
});

describe('parseLines', () => {
  it('splits on commas and spaces, keeping each line once in upper case', () => {
    expect(parseLines('8, 15 n3;  8')).toEqual(['8', '15', 'N3']);
    expect(parseLines('  ')).toEqual([]);
  });
});

describe('sharedLines', () => {
  it('keeps the venue lines the teacher takes, in the venue order', () => {
    expect(sharedLines(['6', 'k', '112'], ['112', 'K', '8'])).toEqual(['k', '112']);
  });
});
