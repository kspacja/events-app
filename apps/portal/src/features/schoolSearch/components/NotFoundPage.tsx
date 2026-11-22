import { SEARCH_LABELS } from '../labels';
import { BackToCalendar } from './BackToCalendar';
import styles from './SearchPage.module.css';

/** The 404 text alone, for a layout that already gives the page's <main> (the month at the root, stage 3.13). */
export function NotFoundContent() {
  return (
    <div className={styles.inner}>
      <BackToCalendar />
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>{SEARCH_LABELS.notFoundTitle}</h1>
          <p className={styles.lead}>{SEARCH_LABELS.notFoundLead}</p>
        </div>
      </header>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <main className={styles.page}>
      <NotFoundContent />
    </main>
  );
}
