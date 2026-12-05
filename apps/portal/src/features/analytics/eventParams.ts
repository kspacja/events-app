import type { OccurrenceListing } from '@events/contract/listing';
import { localDayOf } from '@events/time';
import { formatLocalTime } from '@/lib/format';
import { formatPrice } from '@/features/schools/eventDetails/eventFacts';
import { SCHOOL_FILTERS, TRAIT_PARAMS } from '@/features/schools/schoolFilters';

// GA4 cuts event parameter values at 100 characters
const MAX_VALUE = 100;
const NO_DATA = 'brak danych';

/** What GA gets about one event: its readable traits, so reports need no matching of ids. */
export type EventParams = Readonly<Record<string, string | number>>;

const clip = (value: string) => value.slice(0, MAX_VALUE);

function traitLabels(trait: 'ages' | 'groupSizes', values: readonly string[] | undefined): string {
  const filter = SCHOOL_FILTERS.find(({ param }) => param === TRAIT_PARAMS[trait]);
  const labels = (filter?.options ?? []).filter(({ value }) => values?.includes(value)).map(({ label }) => label);
  return labels.length > 0 ? clip(labels.join(', ')) : NO_DATA;
}

/** The event's parameters from a listing: id, occurrence, title, organizer, price, ages, group sizes, special needs. */
export function eventParamsOf({ event, startsAt, price }: OccurrenceListing): EventParams {
  return {
    event_id: event.id,
    occurrence_start: `${localDayOf(startsAt)} ${formatLocalTime(startsAt)}`,
    event_title: clip(event.title),
    organizer_name: event.organizer ? clip(event.organizer.name) : NO_DATA,
    price: price ? formatPrice(price) : NO_DATA,
    ...(price ? { price_from: price.kind === 'free' ? 0 : price.from } : {}),
    age_groups: traitLabels('ages', event.school?.ages),
    group_sizes: traitLabels('groupSizes', event.school?.groupSizes),
    special_needs: event.specialNeeds === undefined ? NO_DATA : event.specialNeeds ? 'tak' : 'nie',
  };
}

/** A saved event knows only its id and title. */
export function savedEventParams(eventId: string, title: string): EventParams {
  return { event_id: eventId, event_title: clip(title) };
}
