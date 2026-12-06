'use client';

import type { ReactNode } from 'react';
import type { SiteEvents } from '@/features/analytics/events';
import { track } from '@/features/analytics/track';
import { ChevronIcon } from './icons';
import styles from './EventPage.module.css';

interface FoldProps {
  readonly icon: ReactNode;
  readonly title: string;
  /** Its name in analytics, sent when it opens. */
  readonly name: SiteEvents['fold_open']['fold'];
  readonly children: ReactNode;
}

/** A folded section of the event page; opening it counts as `fold_open`. */
export function Fold({ icon, title, name, children }: FoldProps) {
  return (
    <details className={styles.fold} onToggle={(event) => event.currentTarget.open && track('fold_open', { fold: name })}>
      <summary className={styles.foldSummary}>
        <span className={styles.foldIcon}>{icon}</span>
        <span className={styles.foldTitle}>{title}</span>
        <span className={styles.foldChevron}>
          <ChevronIcon />
        </span>
      </summary>
      <div className={styles.foldBody}>{children}</div>
    </details>
  );
}
