import { Skeleton } from '@/components/Skeleton';
import { TEACHER_LABELS as LABELS } from '../labels';
import styles from './Account.module.css';

/** The sign-in and registration pages while they load: a title, a lead and `fields` fields. */
export function AuthSkeleton({ fields = 1 }: { readonly fields?: number }) {
  return (
    <main className={styles.page} aria-busy="true">
      <p role="status" className="visually-hidden">
        {LABELS.loading}
      </p>
      <div className={`${styles.narrow} ${styles.card}`}>
        <Skeleton width="60%" height={32} />
        <Skeleton height={36} />
        {Array.from({ length: fields }, (_, index) => (
          <Skeleton key={index} height={68} radius="var(--radius-lg)" />
        ))}
        <Skeleton height={44} radius="var(--radius-lg)" />
      </div>
    </main>
  );
}
