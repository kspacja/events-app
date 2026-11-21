import 'server-only';

import { loadEventPage } from '@/features/eventPage/eventPageSource';
import { hasStarted } from '@/features/schools/hasStarted';
import type { SavedEventNow } from './savedContract';

/** Each saved event as it is now; an event the API no longer knows is left out. */
export async function savedOverview(eventIds: readonly string[], now: number): Promise<SavedEventNow[]> {
  const pages = await Promise.all(eventIds.map(async (eventId) => ({ eventId, page: await loadEventPage(eventId) })));
  return pages.flatMap(({ eventId, page }) => {
    if (!page) return [];
    const { occurrences } = page;
    const upcoming = new Map<string, string>(
      occurrences.filter(({ startsAt }) => !hasStarted(startsAt, now)).map(({ occurrenceId, startsAt }) => [occurrenceId, startsAt]),
    );
    return [
      {
        eventId,
        next: occurrences.find(({ occurrenceId }) => upcoming.has(occurrenceId)) ?? null,
        last: occurrences[occurrences.length - 1],
        availability: (page.availability ?? []).flatMap((change) => {
          const startsAt = upcoming.get(change.occurrenceId);
          return startsAt ? [{ ...change, startsAt }] : [];
        }),
      },
    ];
  });
}
