import { readConsent } from './consent';
import type { EventEvents, EventSource, SiteEvents } from './events';
import type { EventParams } from './eventParams';
import { sendToGa, setUserProperties } from './gtag';
import { nextJourneyStep } from './journey';

/** A site event; nothing goes out before a yes or without GA. */
export function track<Name extends keyof SiteEvents>(name: Name, params: SiteEvents[Name]): void {
  if (readConsent() !== 'granted') return;
  sendToGa(name, params);
}

/** An event about one event: its parameters and the next journey step travel with it. */
export function trackEvent<Name extends keyof EventEvents>(
  name: Name,
  event: EventParams,
  params: EventEvents[Name],
  // Where the journey starts if this is its first step; events with a `source` start it there
  entry: EventSource = 'source' in params ? (params as { source: EventSource }).source : 'bar',
): void {
  if (readConsent() !== 'granted') return;
  sendToGa(name, { ...event, ...nextJourneyStep(String(event.event_id), entry), ...params });
}

/** Signed in or out, so every later click can be split by it. */
export function trackSignedIn(signedIn: boolean): void {
  if (readConsent() !== 'granted') return;
  setUserProperties({ signed_in: signedIn ? 'tak' : 'nie' });
}
