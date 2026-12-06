'use client';

import { createContext, useContext, useEffect, type ReactNode } from 'react';
import type { EventParams } from './eventParams';
import type { EventEvents, EventSource } from './events';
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

type SourcedEvent = { [Name in keyof EventEvents]: EventEvents[Name] extends { source: EventSource } ? Name : never }[keyof EventEvents];
type Extra<Name extends SourcedEvent> = Omit<EventEvents[Name], 'source'>;

/** Sends an event about the surrounding `TrackedEvent` from where it sits; outside one, nothing. */
export function useTrackEvent() {
  const tracked = useContext(TrackedEventContext);
  return <Name extends SourcedEvent>(name: Name, ...[extra]: keyof Extra<Name> extends never ? [] : [Extra<Name>]) => {
    if (!tracked) return;
    trackEvent<SourcedEvent>(name, tracked.params, { ...extra, source: tracked.source } as EventEvents[Name]);
  };
}

/** `event_page_open` once per event page; a journey handed over from the month carries on, a link starts one. */
export function TrackEventPageOpen({ params }: { readonly params: EventParams }) {
  const eventId = params.event_slug;
  useEffect(() => {
    trackEvent('event_page_open', params, {}, 'link');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);
  return null;
}
