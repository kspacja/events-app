import type { ReactNode } from 'react';
import Link from 'next/link';
import { SCHOOLS_PATH } from '@/features/schools/schoolsHref';
import { SCHOOLS_LABELS } from '@/features/schools/labels';
import { UI_LABELS } from '../labels';
import styles from './TopBar.module.css';

interface TopBarProps {
  /** The page's <h1>, beside the logo. */
  readonly title?: string;
  /** Full width, for pages that span the whole screen (the schools month). */
  readonly wide?: boolean;
  /** At the bar's end, e.g. the schools search (stage 3.10). */
  readonly search?: ReactNode;
  /** After the search: the teacher's sign-in or account link (stage 3.12). */
  readonly account?: ReactNode;
}

export function TopBar({ title, wide = false, search, account }: TopBarProps) {
  return (
    <div className={styles.bar}>
      <div className={styles.inner} data-wide={wide || undefined}>
        <Link href="/" className={styles.logo} aria-label={UI_LABELS.logoLabel}>
          {UI_LABELS.logo}
          <span className={styles.dot} aria-hidden="true">
            .
          </span>
        </Link>
        {/* Only the schools page has a title, and its link would point to itself */}
        {title ? (
          <h1 className={styles.title}>{title}</h1>
        ) : null}
        {search}
        {account}
      </div>
    </div>
  );
}
