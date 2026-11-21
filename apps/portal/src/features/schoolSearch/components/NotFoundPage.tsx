import { SEARCH_LABELS } from '../labels';
import { BackToCalendar } from './BackToCalendar';
import styles from './SearchPage.module.css';

export function NotFoundPage() {
  return (
    <main className={styles.page}>
      <div className={styles.inner}>
        <BackToCalendar />
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>{SEARCH_LABELS.notFoundTitle}</h1>
            <p className={styles.lead}>{SEARCH_LABELS.notFoundLead}</p>
          </div>
        </header>
      </div>
    </main>
  );
}
