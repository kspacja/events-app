import { describe, expect, it } from 'vitest';
import { scrubSearchTerm } from './scrubSearchTerm';

describe('scrubSearchTerm', () => {
  it('keeps the words and drops emails and phone numbers', () => {
    expect(scrubSearchTerm('teatr jan.kowalski@szkola.pl 600 123 456 lalki')).toBe('teatr [usunięte] [usunięte] lalki');
  });
});
