import type { ReactNode } from 'react';
import styles from './Account.module.css';

/** The narrow card of the sign-in and registration pages. */
export function AuthCard({ title, lead, children }: { readonly title?: string; readonly lead?: string; readonly children: ReactNode }) {
  return (
    <main className={styles.page}>
      <div className={`${styles.narrow} ${styles.card}`}>
        {title ? <h1 className={styles.title}>{title}</h1> : null}
        {lead ? <p className={styles.lead}>{lead}</p> : null}
        {children}
      </div>
    </main>
  );
}
