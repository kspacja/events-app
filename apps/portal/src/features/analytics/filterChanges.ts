import { LOCALITY_PARAM, RADIUS_PARAM } from '@/features/locality/place';
import type { FilterSelection } from '@/features/schools/schoolFilters';
import { track } from './track';

// The place has its own event; the filters are the rest of the selection
const PLACE_PARAMS = new Set([LOCALITY_PARAM, RADIUS_PARAM]);

export interface FilterChange {
  readonly filter: string;
  readonly value: string;
  readonly action: 'add' | 'remove';
}

/** Every option added or removed between two selections, place left out. */
export function filterChanges(before: FilterSelection, after: FilterSelection): FilterChange[] {
  const params = new Set([...Object.keys(before), ...Object.keys(after)].filter((param) => !PLACE_PARAMS.has(param)));
  return [...params].flatMap((filter) => {
    const was = before[filter] ?? [];
    const is = after[filter] ?? [];
    return [
      ...is.filter((value) => !was.includes(value)).map((value) => ({ filter, value, action: 'add' as const })),
      ...was.filter((value) => !is.includes(value)).map((value) => ({ filter, value, action: 'remove' as const })),
    ];
  });
}

/** One `filters_clear` when the change empties the filters, otherwise a `filter_change` per option; a new radius as `locality_change`. */
export function trackFilterChanges(before: FilterSelection, after: FilterSelection): void {
  const changes = filterChanges(before, after);
  const emptied = changes.length > 1 && changes.every(({ action }) => action === 'remove');
  if (emptied) track('filters_clear', {});
  else changes.forEach((change) => track('filter_change', change));
  const radius = after[RADIUS_PARAM]?.[0];
  if (radius !== undefined && radius !== before[RADIUS_PARAM]?.[0]) track('locality_change', { radius_km: Number(radius), method: 'radius' });
}
