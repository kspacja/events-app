'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import type { CalendarDay } from '@events/time';
import { Skeleton } from '@/components/Skeleton';
import { ResultsList } from '@/features/schoolSearch/components/ResultsList';
import { eventPageHref } from '@/features/schoolSearch/searchHref';
import { TEACHER_LABELS as LABELS } from '../labels';
import { CALENDAR_PATH } from '@/features/schools/schoolsHref';
import type { SavedState } from '../useSavedNow';
import styles from './Dashboard.module.css';
import account from './Account.module.css';
import { trackEvent } from '@/features/analytics/track';
import { savedEventParams } from '@/features/analytics/eventParams';

function Content({ saved, today, now }: { readonly saved: SavedState; readonly today: CalendarDay; readonly now: number }) {
  if (saved.status === 'loading') {
    return (
      <div className={styles.list} role="status" aria-label={LABELS.loading}>
        <Skeleton height={96} radius="var(--radius-2xl)" />
        <Skeleton height={96} radius="var(--radius-2xl)" />
      </div>
    );
  }
  if (saved.status === 'failed') return <p className={styles.empty}>{LABELS.savedFailed}</p>;
  if (saved.events.length === 0) {
    return (
      <>
        <p className={styles.empty}>{LABELS.noSaved}</p>
        <Link href={CALENDAR_PATH} className={account.secondary}>
          {LABELS.browse}
        </Link>
      </>
    );
  }
  const upcoming = saved.events.flatMap(({ next }) => (next ? [next] : [])).sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const over = saved.events.filter(({ next }) => !next);
  return (
    <>
      {upcoming.length > 0 ? (
        // The rows open the event details, which read the address
        <Suspense fallback={null}>
          <ResultsList listings={upcoming} today={today} now={now} source="dashboard" />
        </Suspense>
      ) : null}
      {over.length > 0 ? (
        <>
          <h3 className={styles.subTitle}>{LABELS.savedPast}</h3>
          <ul className={styles.list}>
            {over.map(({ eventId, last }) => (
              <li key={eventId}>
                <Link
                  href={eventPageHref(eventId)}
                  className={account.link}
                  onClick={() => trackEvent('saved_event_open', savedEventParams(eventId, last.event.title), {}, 'dashboard')}
                >
                  {last.event.title}
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </>
  );
}

/** The saved events as search result rows at their next occurrence; those that are over below. */
export function SavedPanel(props: { readonly saved: SavedState; readonly today: CalendarDay; readonly now: number }) {
  return (
    <section className={styles.panel} aria-labelledby="saved">
      <h2 id="saved" className={styles.panelTitle}>
        {LABELS.saved}
      </h2>
      <Content {...props} />
    </section>
  );
}
