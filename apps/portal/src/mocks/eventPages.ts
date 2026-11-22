import { http, HttpResponse } from 'msw';
import {
  occurrenceStatusSchema,
  SIMILAR_EVENTS_LIMIT,
  type EventPageDetails,
  type OccurrenceAvailability,
  type VenueTransit,
} from '@events/contract/event-page';
import type { OccurrenceListing } from '@events/contract/listing';
import { compareListings } from '@events/contract/source';
import { currentEventDay, eventDayOf } from '@events/time';
import { venueKey } from '@/features/schoolSearch/searchHref';
import { hasStarted } from '@/features/schools/hasStarted';

type DetailsFor = (listing: OccurrenceListing) => EventPageDetails | undefined;

function shared(a: readonly string[] = [], b: readonly string[] = []): number {
  return a.filter((value) => b.includes(value)).length;
}

/** Prototype: how much two school events have in common — categories, ages, subjects and kind. */
export function similarity(a: OccurrenceListing['event'], b: OccurrenceListing['event']): number {
  return (
    shared(a.categories.map(({ slug }) => slug), b.categories.map(({ slug }) => slug)) * 2 +
    shared(a.school?.ages, b.school?.ages) +
    shared(a.school?.subjects, b.school?.subjects) * 2 +
    shared(a.school?.kinds, b.school?.kinds)
  );
}

/** The next occurrence from `today` of every other school event that shares something, best match first. */
export function similarTo(event: OccurrenceListing['event'], listings: readonly OccurrenceListing[], today: string): OccurrenceListing[] {
  const next = new Map<string, OccurrenceListing>();
  for (const listing of [...listings].sort(compareListings)) {
    const other = listing.event;
    if (other.id === event.id || !other.forSchools || eventDayOf(listing.startsAt) < today || next.has(other.id)) continue;
    next.set(other.id, listing);
  }
  return [...next.values()]
    .map((listing) => ({ listing, score: similarity(event, listing.event) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || compareListings(a.listing, b.listing))
    .slice(0, SIMILAR_EVENTS_LIMIT)
    .map(({ listing }) => listing);
}

const HOUR_MS = 60 * 60 * 1000;

/** A stable small number from a text (FNV-1a), so the same occurrence always gets the same sample change. */
function hashOf(text: string): number {
  let hash = 0x811c9dc5;
  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0;
  return hash;
}

/** Prototype: about every second upcoming occurrence changed availability within the last three days. */
export function sampleAvailability(occurrences: readonly OccurrenceListing[], now: number): OccurrenceAvailability[] {
  return occurrences.flatMap(({ occurrenceId, startsAt }) => {
    const hash = hashOf(occurrenceId);
    // Half the hashes land past the statuses: those occurrences did not change
    const status = occurrenceStatusSchema.options[hash % 6];
    if (!status || hasStarted(startsAt, now)) return [];
    const changedAt = new Date(now - (1 + (hash % 72)) * HOUR_MS).toISOString();
    return [{ occurrenceId, status, changedAt }];
  });
}

/** `GET /events/:id`: every occurrence of the event, its page details and similar events; 404 for an unknown event. */
export function eventPageHandler(
  eventsApiUrl: string,
  getListings: () => readonly OccurrenceListing[],
  detailsFor: DetailsFor,
  transit: Readonly<Record<string, VenueTransit>> = {},
) {
  return http.get(`${eventsApiUrl}/events/:id`, ({ params }) => {
    const listings = getListings();
    const occurrences = listings.filter(({ event }) => event.id === params.id).sort(compareListings);
    if (occurrences.length === 0) return HttpResponse.json({ error: 'Not found.' }, { status: 404 });
    const details = detailsFor(occurrences[0]);
    const venueTransit = transit[venueKey(occurrences[0].venue)];
    const now = new Date();
    return HttpResponse.json({
      occurrences,
      ...(details ? { details } : {}),
      ...(venueTransit ? { transit: venueTransit } : {}),
      availability: sampleAvailability(occurrences, now.getTime()),
      similar: similarTo(occurrences[0].event, listings, currentEventDay(now)),
    });
  });
}
