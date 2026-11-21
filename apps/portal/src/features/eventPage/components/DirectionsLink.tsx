'use client';

import { schoolAddress } from '@/features/teacher/profile';
import { useTeacher } from '@/features/teacher/teacherStore';
import { directionsHref } from '../directions';
import { EVENT_PAGE_LABELS as LABELS } from '../labels';
import { ExternalIcon } from './icons';
import styles from './EventPage.module.css';

/** An outlined link to Google Maps directions, from the teacher's address when known; it opens in a new tab, which the label tells screen readers. */
export function DirectionsLink({ lat, lng }: { readonly lat: number; readonly lng: number }) {
  const teacher = useTeacher();
  const origin = teacher ? schoolAddress(teacher.profile) : null;
  return (
    <a href={directionsHref({ lat, lng }, origin)} target="_blank" rel="noopener noreferrer" className={styles.directions}>
      {origin ? LABELS.directionsFromAddress : LABELS.directions}
      <span className="visually-hidden">{LABELS.newTab}</span>
      <ExternalIcon />
    </a>
  );
}
