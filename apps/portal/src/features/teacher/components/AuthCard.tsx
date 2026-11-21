import type { ReactNode } from 'react';
import styles from './Account.module.css';

/** The narrow card of the sign-in pages that are not a dialog. */
export function AuthCard({ children }: { readonly children: ReactNode }) {
  return (
    <main className={styles.page}>
      <div className={`${styles.narrow} ${styles.card}`}>{children}</div>
    </main>
  );
}
