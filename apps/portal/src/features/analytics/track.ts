import { readConsent } from './consent';
import type { EventEvents, EventSource, SiteEvents } from './events';
import type { EventParams } from './eventParams';
import { sendToGa, setUserProperties } from './gtag';
import { nextJourneyStep, takeHandOff } from './journey';
import { yesNo } from './values';

let pageView = 0;

/** A site event; nothing goes out before a yes or without GA. */
export function track<Name extends keyof SiteEvents>(name: Name, params: SiteEvents[Name]): void {
  if (readConsent() !== 'granted') return;
  sendToGa(name, params);
}

/** A page view for a new path; events that count once per page read `currentPageView()`. */
export function trackPageView(): void {
  pageView += 1;
  sendToGa('page_view', { page_location: window.location.href, page_title: document.title });
}

export function currentPageView(): number {
  return pageView;
}

// Events with a `source` start a journey there; the rest must say where
type EntryArgs<Params> = Params extends { source: EventSource } ? [] : [entry: EventSource];

/** An event about one event: its parameters and the next journey step travel with it. Says whether it went out. */
export function trackEvent<Name extends keyof EventEvents>(
  name: Name,
  event: EventParams,
  params: EventEvents[Name],
  ...[entry]: EntryArgs<EventEvents[Name]>
): boolean {
  if (readConsent() !== 'granted') return false;
  const start = entry ?? (params as { source: EventSource }).source;
  // The event page carries on a journey handed over by a click in the month; a link or reload starts a new one
  const restart = name === 'event_page_open' && !takeHandOff(event.event_slug);
  sendToGa(name, { ...event, ...nextJourneyStep(event.event_slug, start, restart), ...params });
  return true;
}

/** Signed in or out, so every later click can be split by it. */
export function trackSignedIn(signedIn: boolean): void {
  setUserProperties({ signed_in: yesNo(signedIn) });
}
