'use client';

import { useId } from 'react';
import { trackEvent } from '@/features/analytics/track';
import { useTrackedEvent } from '@/features/analytics/TrackedEvent';
import { addressLine } from '@/features/teacher/profile';
import { useTeacher } from '@/features/teacher/teacherStore';
import { directionsHref } from '../directions';
import { EVENT_PAGE_LABELS as LABELS } from '../labels';
import { ExternalIcon } from './icons';
import styles from './EventPage.module.css';

/** An outlined link to Google Maps directions, from the teacher's address when known; the hint below says where it opens. */
export function DirectionsLink({ lat, lng }: { readonly lat: number; readonly lng: number }) {
  const hintId = useId();
  const teacher = useTeacher();
  const origin = teacher ? addressLine(teacher.profile) : null;
  const tracked = useTrackedEvent();
  return (
    <div className={styles.directionsBox}>
      <a
        href={directionsHref({ lat, lng }, origin)}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.directions}
        aria-describedby={hintId}
        onClick={() => tracked && trackEvent('directions_click', tracked.params, { source: tracked.source })}
      >
        {origin ? LABELS.directionsFromAddress : LABELS.directions}
        <ExternalIcon />
      </a>
      <p id={hintId} className={styles.directionsHint}>
        {LABELS.directionsHint}
      </p>
    </div>
  );
}
