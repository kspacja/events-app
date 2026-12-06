import { clipValue } from './values';

// Emails and phone numbers someone might type into the search box never reach GA
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/g;
const PHONE = /(?:\+?\d[\d\s-]{7,}\d)/g;
const REMOVED = '[usunięte]';

export function scrubSearchTerm(term: string): string {
  return clipValue(term.replace(EMAIL, REMOVED).replace(PHONE, REMOVED));
}
