import { useEffect, useRef } from 'react';
import type { OccurrenceListing } from '@events/contract/listing';
import { eventParamsOf } from './eventParams';
import { currentPageView, trackEvent } from './track';

// Long enough to skip a pointer just passing over the bar on its way elsewhere
export const HOVER_DELAY_MS = 600;

// One hover per event per page view: a second look at the same bar adds nothing
const hovered = new Set<string>();

/** `event_hover` after the pointer rests on the bar; `null` (a past event, no tile) tracks nothing. */
export function useHoverTracking(listing: OccurrenceListing | null) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);
  return {
    start: () => {
      if (!listing) return;
      stop();
      timer.current = setTimeout(() => {
        const key = `${currentPageView()}|${listing.event.id}`;
        if (hovered.has(key)) return;
        if (trackEvent('event_hover', eventParamsOf(listing), {}, 'bar')) hovered.add(key);
      }, HOVER_DELAY_MS);
    },
    stop,
  };
}
