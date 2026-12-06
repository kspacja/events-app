import type { OccurrenceListing } from '@events/contract/listing';
import { localDayOf } from '@events/time';
import { formatLocalTime } from '@/lib/format';
import { formatPrice } from '@/features/schools/eventDetails/eventFacts';
import { SCHOOL_FILTERS, TRAIT_PARAMS } from '@/features/schools/schoolFilters';

import { clipValue, NO_DATA, yesNo } from './values';

/** What GA gets about one event: its readable traits, so reports need no matching of ids. */
export type EventParams = { readonly event_slug: string } & Readonly<Record<string, string | number>>;

function traitLabels(trait: 'ages' | 'groupSizes', values: readonly string[] | undefined): string {
  const filter = SCHOOL_FILTERS.find(({ param }) => param === TRAIT_PARAMS[trait]);
  const labels = (filter?.options ?? []).filter(({ value }) => values?.includes(value)).map(({ label }) => label);
  return labels.length > 0 ? clipValue(labels.join(', ')) : NO_DATA;
}

/** The event's parameters from a listing: id, occurrence, title, organizer, price, ages, group sizes, special needs. */
export function eventParamsOf({ event, startsAt, price }: OccurrenceListing): EventParams {
  return {
    // Not event_id: gtag reserves it for deduplication and sends it as evnid
    event_slug: event.id,
    occurrence_start: `${localDayOf(startsAt)} ${formatLocalTime(startsAt)}`,
    event_title: clipValue(event.title),
    organizer_name: event.organizer ? clipValue(event.organizer.name) : NO_DATA,
    price: price ? formatPrice(price) : NO_DATA,
    ...(price ? { price_from: price.kind === 'free' ? 0 : price.from } : {}),
    age_groups: traitLabels('ages', event.school?.ages),
    group_sizes: traitLabels('groupSizes', event.school?.groupSizes),
    special_needs: event.specialNeeds === undefined ? NO_DATA : yesNo(event.specialNeeds),
  };
}
