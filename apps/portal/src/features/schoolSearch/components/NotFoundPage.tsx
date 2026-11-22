import { SEARCH_LABELS } from '../labels';
import { BackToCalendar } from './BackToCalendar';
import styles from './SearchPage.module.css';

/** `inPage`: inside a layout that already has the page's <main> (the month at the root, stage 3.13). */
export function NotFoundPage({ inPage = false }: { readonly inPage?: boolean }) {
  const content = (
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
  return inPage ? content : <main className={styles.page}>{content}</main>;
}
