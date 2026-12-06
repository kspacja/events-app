'use client';

import { useEffect } from 'react';
import { track } from './track';

// Emails and phone numbers someone might type into the search box never reach GA
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/g;
const PHONE = /(?:\+?\d[\d\s-]{7,}\d)/g;
const REMOVED = '[usunięte]';

export function scrubSearchTerm(term: string): string {
  return term.replace(EMAIL, REMOVED).replace(PHONE, REMOVED).slice(0, 100);
}

/** `search` once per results page, with the term and how many events it found. */
export function TrackSearch({ term, resultsCount }: { readonly term: string; readonly resultsCount: number }) {
  useEffect(() => {
    track('search', { search_term: scrubSearchTerm(term), results_count: resultsCount });
  }, [term, resultsCount]);
  return null;
}
