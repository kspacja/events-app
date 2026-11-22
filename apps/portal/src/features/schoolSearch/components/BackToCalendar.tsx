import Link from 'next/link';
import { SEARCH_LABELS } from '../labels';
import { CALENDAR_PATH } from '@/features/schools/schoolsHref';
import styles from './SearchPage.module.css';

export function BackToCalendar() {
  return (
    <Link href={CALENDAR_PATH} className={styles.back}>
      <span aria-hidden="true">←</span> {SEARCH_LABELS.backToCalendar}
    </Link>
  );
}
