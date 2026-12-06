'use client';

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { CalendarDay } from '@events/time';
import { dayNoteOn } from '@events/time/holidays';
import type { OccurrenceId, OccurrenceListing } from '@events/contract/listing';
import { CARD_SAVE_BUTTON_CLASS, OccurrenceCard } from '@/features/events/components/OccurrenceCard';
import { SaveButton } from '@/features/eventPage/components/SaveButton';
import { eventParamsOf } from '@/features/analytics/eventParams';
import { TrackedEvent } from '@/features/analytics/TrackedEvent';
import { track } from '@/features/analytics/track';
import { useHoverTracking } from '@/features/analytics/useHoverTracking';
import { UI_LABELS } from '@/features/events/labels';
import type { ScheduleDay } from '@/features/events/schedule';
import { occurrenceDomId } from '@/features/events/scheduleDom';
import { LocalityPicker } from '@/features/locality/components/LocalityPicker';
import { formatDay, formatLocalTime } from '@/lib/format';
import { CALENDAR_LABELS, MONTH_LABELS, WEEKDAY_SHORT_NAMES } from '../labels';
import { MonthDayDrawer } from './MonthDayDrawer';
import { EventDetailsDialog } from '../eventDetails/EventDetailsDialog';
import { openEventDetails } from '../eventDetails/eventParam';
import { hasStarted } from '../hasStarted';
import { useFiltersQuery } from '../filtersQueryContext';
import { addMonths, firstDayOf, monthOf, type CalendarMonth } from '../monthCalendar';
import { schoolsMonthHref } from '../schoolsHref';
import { PeriodArrow } from './WeekArrow';
import { formatPassedWeeks, type PassedWeeks } from '../monthWeeks';
import styles from './MonthGrid.module.css';

// One source for the bar size, read by the CSS and by the count of bars that fit a day
const BAR_HEIGHT = 26;
const BAR_GAP = 4;
// Until the first measurement, e.g. in the server render
const DEFAULT_CAPACITY = 4;
// Thursday on: the tile opens to the left, so it stays on the page
const END_ALIGNED_FROM = 3;
// The last two rows open their tiles upwards
const UPWARD_ROWS = 2;
// Phones list the days one under another, each with up to this many bars
const PHONE_QUERY = '(max-width: 768px)';
const PHONE_CAPACITY = 10;
// Saturday and Sunday share one narrow column on wider screens
const WEEKEND_FROM = 5;

const REVEAL_EVENT = 'month-grid:reveal';

/** From the map: focus the occurrence's bar, or open its day's drawer when it hides behind "+N". */
export function revealInMonth(occurrenceId: OccurrenceId) {
  document.dispatchEvent(new CustomEvent<OccurrenceId>(REVEAL_EVENT, { detail: occurrenceId }));
}

function flash(bar: HTMLElement) {
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  bar.scrollIntoView({ block: 'center', behavior });
  bar.focus({ preventScroll: true });
  bar.dataset.revealed = 'true';
  bar.addEventListener('animationend', () => delete bar.dataset.revealed, { once: true });
}

function barsThatFit(list: HTMLElement | null | undefined): number {
  return list ? Math.max(1, Math.floor((list.clientHeight + BAR_GAP) / (BAR_HEIGHT + BAR_GAP))) : DEFAULT_CAPACITY;
}

/** How many bars fit in a weekday and in a half-height weekend day; one list of each is enough to measure. */
function useCapacity() {
  const ref = useRef<HTMLOListElement>(null);
  const [capacity, setCapacity] = useState(DEFAULT_CAPACITY);
  const [weekendCapacity, setWeekendCapacity] = useState(DEFAULT_CAPACITY);
  const [isPhone, setIsPhone] = useState(false);
  useEffect(() => {
    // Weeks start on Monday, so the first list is a weekday's
    const list = ref.current?.querySelector<HTMLElement>('[data-bars]');
    const weekendList = ref.current?.querySelector<HTMLElement>(`[data-weekday="${WEEKEND_FROM}"] [data-bars]`);
    if (!list) return;
    const phone = window.matchMedia(PHONE_QUERY);
    function update() {
      setIsPhone(phone.matches);
      setCapacity(phone.matches ? PHONE_CAPACITY : barsThatFit(list));
      setWeekendCapacity(phone.matches ? PHONE_CAPACITY : barsThatFit(weekendList));
    }
    const measure = new ResizeObserver(update);
    measure.observe(list);
    if (weekendList) measure.observe(weekendList);
    phone.addEventListener('change', update);
    return () => {
      measure.disconnect();
      phone.removeEventListener('change', update);
    };
  }, []);
  return { ref, capacity, weekendCapacity, isPhone };
}

interface MonthBarProps {
  readonly listing: OccurrenceListing;
  readonly alignEnd: boolean;
  readonly upward: boolean;
  /** Already started (also earlier today): faded, no tile on hover; the details still open on click. */
  readonly past: boolean;
}

/** "10:00 Title"; hovering or focusing it shows the event's tile, clicking it opens the details. */
function MonthBar({ listing, alignEnd, upward, past }: MonthBarProps) {
  const tileId = useId();
  const hover = useHoverTracking(past ? null : listing);

  return (
    <li
      className={styles.entry}
      data-align={alignEnd ? 'end' : 'start'}
      data-upward={upward || undefined}
      data-past={past || undefined}
      onMouseEnter={hover.start}
      onMouseLeave={hover.stop}
    >
      <button
        type="button"
        id={occurrenceDomId(listing.occurrenceId)}
        className={styles.bar}
        aria-describedby={past ? undefined : tileId}
        onClick={() => openEventDetails(listing.occurrenceId, 'bar')}
      >
        <span className={styles.time}>{formatLocalTime(listing.startsAt)}</span>{' '}
        <span className={styles.title}>{listing.event.title}</span>
      </button>
      {past ? null : (
        <div id={tileId} className={styles.tile}>
          <OccurrenceCard
            listing={listing}
            variant="popup"
            onSelect={() => openEventDetails(listing.occurrenceId, 'frame')}
            save={
              <TrackedEvent params={eventParamsOf(listing)} source="frame">
                <SaveButton eventId={listing.event.id} title={listing.event.title} className={CARD_SAVE_BUTTON_CLASS} labelClassName="visually-hidden" />
              </TrackedEvent>
            }
          />
        </div>
      )}
    </li>
  );
}

function activeListings({ entries }: ScheduleDay): OccurrenceListing[] {
  return entries.filter(({ active }) => active).map(({ listing }) => listing);
}

interface MonthDayProps {
  readonly scheduleDay: ScheduleDay;
  readonly today: CalendarDay;
  /** The server's moment, in ms: events that have started fade and lose their hover tile. */
  readonly now: number;
  readonly capacity: number;
  /** A weekend day in the narrow column, half a week's height, with its name beside the number. */
  readonly narrow: boolean;
  /** The week's row, placing the day in the grid. */
  readonly row: number;
  readonly upward: boolean;
  readonly selected: boolean;
  /** Opens the day's drawer at `scrollToIndex`; `opener` gets the focus back when it closes. */
  readonly onOpen: (opener: HTMLButtonElement, scrollToIndex: number | null) => void;
}

function MonthDay({ scheduleDay, today, now, capacity, narrow, row, upward, selected, onOpen }: MonthDayProps) {
  const { day, weekdayIndex, inRange, isWeekend } = scheduleDay;
  const listings = activeListings(scheduleDay);
  // The footer below the list always holds its row, so the list has room for exactly `capacity` bars
  const shown = listings.slice(0, capacity);
  const hidden = listings.length - shown.length;
  const isToday = day === today;
  // Days of the months around stay plain, as their events do
  const note = inRange ? dayNoteOn(day) : undefined;
  return (
    <li
      className={styles.day}
      data-in-month={inRange}
      data-weekend={isWeekend}
      data-weekday={weekdayIndex}
      data-narrow={narrow || undefined}
      style={{ '--row': row } as CSSProperties}
      data-past={day < today || undefined}
      data-selected={selected || undefined}
      data-day={day}
      data-empty={listings.length === 0 || undefined}
      data-holiday={note?.kind === 'holiday' || undefined}
      data-break={note?.inBreak || undefined}
      aria-current={isToday ? 'date' : undefined}
    >
      <h3 className={styles.dayHeading}>
        <span className={styles.weekday} aria-hidden="true">
          {formatDay(day, 'EEEE')}
        </span>
        <time dateTime={day} aria-hidden="true">
          {formatDay(day, 'd')}
        </time>
        <span className="visually-hidden">{formatDay(day, 'EEEE, d MMMM')}</span>
        {isToday ? <span className={styles.today}>{UI_LABELS.today}</span> : null}
        {note ? (
          <span className={styles.note} data-starts-row={note.startsRow || undefined} title={note.label}>
            {note.label}
          </span>
        ) : null}
      </h3>
      {/* The note shows in the empty list itself, so it takes none of the room the bars are counted from */}
      <ul className={styles.bars} data-bars data-empty-note={inRange ? MONTH_LABELS.noEvents : undefined}>
        {shown.map((listing) => (
          <MonthBar
            key={listing.occurrenceId}
            listing={listing}
            alignEnd={weekdayIndex >= END_ALIGNED_FROM}
            upward={upward}
            past={hasStarted(listing.startsAt, now)}
          />
        ))}
      </ul>
      {/* Every day keeps this row, even empty, so all lists have the same height */}
      <div className={styles.footer}>
        {listings.length > 0 ? (
          <button
            type="button"
            className={styles.more}
            data-more
            aria-expanded={selected}
            onClick={(event) => {
              track('day_open', { hidden_count: hidden });
              onOpen(event.currentTarget, hidden > 0 ? shown.length : null);
            }}
          >
            {hidden > 0 ? `+${hidden} ${MONTH_LABELS.more}` : MONTH_LABELS.showDay}
          </button>
        ) : null}
      </div>
    </li>
  );
}

/** The grid's row count and bar size, as its CSS reads them. */
export function monthGridStyle(rows: number): CSSProperties {
  return { '--rows': rows, '--bar-height': `${BAR_HEIGHT}px`, '--bar-gap': `${BAR_GAP}px` } as CSSProperties;
}

interface MonthCaptionProps {
  readonly month: CalendarMonth;
  readonly today: CalendarDay;
  readonly passed?: PassedWeeks | null;
}

/** The Miejscowość on the left, the month's name between its arrows, and the note on the weeks that have passed. */
export function MonthCaption({ month, today, passed = null }: MonthCaptionProps) {
  const filtersQuery = useFiltersQuery();
  return (
    <div className={styles.caption}>
      <div className={styles.place}>
        <LocalityPicker />
      </div>
      <div className={styles.monthNav}>
        <PeriodArrow
          direction={-1}
          href={schoolsMonthHref(addMonths(month, -1), filtersQuery)}
          label={CALENDAR_LABELS.previousMonth}
          disabled={month <= monthOf(today)}
          subtle
          trackVia="arrows"
        />
        {/* The dock's h2 already names the month for screen readers */}
        <span className={styles.monthName} aria-hidden="true">
          {formatDay(firstDayOf(month), 'LLLL yyyy')}
        </span>
        <PeriodArrow
          direction={1}
          href={schoolsMonthHref(addMonths(month, 1), filtersQuery)}
          label={CALENDAR_LABELS.nextMonth}
          subtle
          trackVia="arrows"
        />
      </div>
      {passed ? <p className={styles.passed}>{formatPassedWeeks(passed)}</p> : null}
    </div>
  );
}

export function MonthWeekdays() {
  return (
    <div className={styles.weekdays} aria-hidden="true">
      {WEEKDAY_SHORT_NAMES.slice(0, WEEKEND_FROM).map((name) => (
        <span key={name}>{name}</span>
      ))}
      <span>{WEEKDAY_SHORT_NAMES.slice(WEEKEND_FROM).join(' / ')}</span>
    </div>
  );
}

interface MonthGridProps {
  readonly month: CalendarMonth;
  /** The weeks still ahead; those fully gone are left out. */
  readonly weeks: readonly (readonly ScheduleDay[])[];
  /** What the left-out weeks held, for a note above the grid. */
  readonly passed?: PassedWeeks | null;
  readonly today: CalendarDay;
  /** The server's moment, in ms: events that have started fade and lose their hover tile. */
  readonly now: number;
  /** Shown between the caption and the grid, e.g. when nothing lies within the chosen radius. */
  readonly notice?: ReactNode;
}

/** The whole month on one and a half screens: equal week rows, events as bars. */
export function MonthGrid({ month, weeks, passed = null, today, now, notice = null }: MonthGridProps) {
  const { ref, capacity, weekendCapacity, isPhone } = useCapacity();
  const [openDay, setOpenDay] = useState<CalendarDay | null>(null);
  // The drawer slides out before it goes
  const [closing, setClosing] = useState(false);
  const [scrollToIndex, setScrollToIndex] = useState<number | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const open = openDay ? weeks.flat().find(({ day }) => day === openDay) : undefined;
  const closed = useCallback(() => {
    setOpenDay(null);
    setClosing(false);
    // Back to the "+N" that opened it, once the drawer is gone
    requestAnimationFrame(() => openerRef.current?.focus());
  }, []);
  const close = useCallback(() => {
    // No animation runs, so nothing would report its end
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) closed();
    else setClosing(true);
  }, [closed]);
  const openDayDrawer = useCallback((day: CalendarDay, scrollTo: number | null) => {
    setClosing(false);
    setOpenDay(day);
    setScrollToIndex(scrollTo);
  }, []);

  useEffect(() => {
    function reveal(event: Event) {
      const occurrenceId = (event as CustomEvent<OccurrenceId>).detail;
      const bar = document.getElementById(occurrenceDomId(occurrenceId));
      if (bar) {
        flash(bar);
        return;
      }
      for (const scheduleDay of weeks.flat()) {
        const index = activeListings(scheduleDay).findIndex((listing) => listing.occurrenceId === occurrenceId);
        if (index < 0) continue;
        openerRef.current = document.querySelector<HTMLButtonElement>(`[data-day="${scheduleDay.day}"] [data-more]`);
        openDayDrawer(scheduleDay.day, index);
        return;
      }
    }
    document.addEventListener(REVEAL_EVENT, reveal);
    return () => document.removeEventListener(REVEAL_EVENT, reveal);
  }, [weeks, openDayDrawer]);
  return (
    <section aria-label={CALENDAR_LABELS.region} style={monthGridStyle(weeks.length)}>
      <MonthCaption month={month} today={today} passed={passed} />
      {notice}
      <div className={styles.grid}>
        <MonthWeekdays />
        <ol ref={ref} className={styles.days}>
          {weeks.flatMap((week, row) =>
            week.map((scheduleDay) => (
              <MonthDay
                key={scheduleDay.day}
                scheduleDay={scheduleDay}
                today={today}
                now={now}
                capacity={scheduleDay.weekdayIndex >= WEEKEND_FROM ? weekendCapacity : capacity}
                narrow={!isPhone && scheduleDay.weekdayIndex >= WEEKEND_FROM}
                row={row}
                upward={row >= weeks.length - UPWARD_ROWS}
                selected={openDay === scheduleDay.day}
                onOpen={(opener, scrollTo) => {
                  if (openDay === scheduleDay.day && !closing) {
                    close();
                    return;
                  }
                  openerRef.current = opener;
                  openDayDrawer(scheduleDay.day, scrollTo);
                }}
              />
            )),
          )}
        </ol>
      </div>
      {open ? (
        <MonthDayDrawer
          // A drawer changing sides slides in anew from its own edge
          key={open.weekdayIndex >= END_ALIGNED_FROM ? 'start' : 'end'}
          day={open.day}
          listings={activeListings(open)}
          now={now}
          side={open.weekdayIndex >= END_ALIGNED_FROM ? 'start' : 'end'}
          closing={closing}
          scrollToIndex={scrollToIndex}
          onClose={close}
          onClosed={closed}
        />
      ) : null}
      <EventDetailsDialog listings={weeks.flat().flatMap(activeListings)} now={now} />
    </section>
  );
}
