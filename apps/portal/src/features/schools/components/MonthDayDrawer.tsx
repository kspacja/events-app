'use client';

import { useEffect, useId, useRef } from 'react';
import type { CalendarDay } from '@events/time';
import type { OccurrenceListing } from '@events/contract/listing';
import { OccurrenceCard } from '@/features/events/components/OccurrenceCard';
import { openEventDetails } from '../eventDetails/eventParam';
import { hasStarted } from '../hasStarted';
import { formatDay } from '@/lib/format';
import { MONTH_LABELS } from '../labels';
import styles from './MonthDayDrawer.module.css';

interface MonthDayDrawerProps {
  readonly day: CalendarDay;
  readonly listings: readonly OccurrenceListing[];
  /** The side away from the day, so the day stays in sight. */
  readonly side: 'start' | 'end';
  /** Sliding out; `onClosed` follows once it is off the screen. */
  readonly closing?: boolean;
  /** Scrolled into view on open: the first event the day's list could not show, or one picked on the map. */
  readonly scrollToIndex?: number | null;
  readonly onClose: () => void;
  readonly onClosed?: () => void;
  /** The server's moment, in ms: events that have started fade. */
  readonly now: number;
}

/** Not modal: the month stays usable beside it, and another day's "+N" swaps its content. */
export function MonthDayDrawer({
  day,
  listings,
  side,
  closing = false,
  scrollToIndex = null,
  onClose,
  onClosed,
  now,
}: MonthDayDrawerProps) {
  const headingId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);

  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
    const list = listRef.current;
    const item = scrollToIndex === null ? null : list?.children[scrollToIndex];
    if (!list || !item) return;
    // Only the list scrolls; the page stays where it is
    list.scrollTop += item.getBoundingClientRect().top - list.getBoundingClientRect().top;
  }, [day, scrollToIndex]);

  const drawerRef = useRef<HTMLElement>(null);

  // A plain listener: React maps animationend to a prefixed name where AnimationEvent is missing
  useEffect(() => {
    const drawer = drawerRef.current;
    if (!drawer || !closing) return;
    function slidOut(event: Event) {
      // Only the drawer's own slide, not one of its children's
      if (event.target === drawer) onClosed?.();
    }
    drawer.addEventListener('animationend', slidOut);
    return () => drawer.removeEventListener('animationend', slidOut);
  }, [closing, onClosed]);

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      // Esc inside the filters or map dialog closes only that dialog
      if (event.key === 'Escape' && !(event.target instanceof Element && event.target.closest('dialog'))) onClose();
    }
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  return (
    <aside
      role="dialog"
      aria-modal="false"
      aria-labelledby={headingId}
      className={styles.drawer}
      data-side={side}
      data-closing={closing || undefined}
      ref={drawerRef}
    >
      <div className={styles.bar}>
        <h3 id={headingId} ref={headingRef} tabIndex={-1} className={styles.heading}>
          {formatDay(day, 'EEEE, d MMMM')}
        </h3>
        <button type="button" className={styles.close} onClick={onClose}>
          <span aria-hidden="true">×</span>
          <span className="visually-hidden">{MONTH_LABELS.closeDay}</span>
        </button>
      </div>
      <ul ref={listRef} className={styles.list}>
        {listings.map((listing) => (
          <li key={listing.occurrenceId} className={styles.item} data-past={hasStarted(listing.startsAt, now) || undefined}>
            <OccurrenceCard listing={listing} variant="popup" onSelect={() => openEventDetails(listing.occurrenceId, 'drawer')} />
          </li>
        ))}
      </ul>
    </aside>
  );
}
