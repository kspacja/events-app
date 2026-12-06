'use client';

import { createContext, useContext, useEffect, type ReactNode } from 'react';
import type { EventParams } from './eventParams';
import type { EventSource } from './events';
import { trackEvent } from './track';

interface TrackedEventValue {
  readonly params: EventParams;
  readonly source: EventSource;
}

const TrackedEventContext = createContext<TrackedEventValue | null>(null);

/** The event the buttons inside are about, and where they sit, so save, contact and directions report it. */
export function TrackedEvent({ params, source, children }: TrackedEventValue & { readonly children: ReactNode }) {
  return <TrackedEventContext value={{ params, source }}>{children}</TrackedEventContext>;
}

export function useTrackedEvent(): TrackedEventValue | null {
  return useContext(TrackedEventContext);
}

/** `event_page_open` once per event page; a journey from the month carries on, a link starts one. */
export function TrackEventPageOpen({ params }: { readonly params: EventParams }) {
  const eventId = params.event_id;
  useEffect(() => {
    trackEvent('event_page_open', params, {}, 'link');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);
  return null;
}
