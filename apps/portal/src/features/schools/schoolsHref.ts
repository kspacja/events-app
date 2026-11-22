import type { CalendarDay } from '@events/time';
import type { CalendarMonth } from './monthCalendar';

/** The home page: it opens the current schools month (stage 3.13). */
export const CALENDAR_PATH = '/';

/** The parked schools week's path (stage 3.13); its old links lead to the home page now. */
export const SCHOOLS_PATH = '/dla-szkol';

/** The schools page for a week (its Monday), with the filters' query and optionally a hash that the week strip reads once. */
export function schoolsHref(week: CalendarDay, anchor?: string, filtersQuery = ''): string {
  return `${SCHOOLS_PATH}/${week}${filtersQuery}${anchor ? `#${anchor}` : ''}`;
}

/** The schools month, the home page (stage 3.13), with the filters' query. */
export function schoolsMonthHref(month: CalendarMonth, filtersQuery = ''): string {
  return `/${month}${filtersQuery}`;
}
