'use client';

import { useEffect } from 'react';
import { scrubSearchTerm } from './scrubSearchTerm';
import { track } from './track';

/** `search` once per results page, with the term and how many events it found. */
export function TrackSearch({ term, resultsCount }: { readonly term: string; readonly resultsCount: number }) {
  useEffect(() => {
    track('search', { search_term: scrubSearchTerm(term), results_count: resultsCount });
  }, [term, resultsCount]);
  return null;
}
