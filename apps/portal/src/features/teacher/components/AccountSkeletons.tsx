import { Skeleton } from '@/components/Skeleton';
import { TEACHER_LABELS as LABELS } from '../labels';
import styles from './Account.module.css';
import dashboard from './Dashboard.module.css';

function Status() {
  return (
    <p role="status" className="visually-hidden">
      {LABELS.loading}
    </p>
  );
}

/** A conversation while it loads: the heading, a few messages and the reply box. */
export function ConversationSkeleton() {
  return (
    <main className={styles.page} aria-busy="true">
      <Status />
      <div className={styles.inner}>
        <Skeleton width={120} height={16} />
        <div className={dashboard.skeletonHeader}>
          <Skeleton width="60%" height={32} />
          <Skeleton width="45%" />
        </div>
        <div className={dashboard.skeletonStack}>
          <Skeleton width="70%" height={72} radius="var(--radius-xl)" />
          <Skeleton width="70%" height={96} radius="var(--radius-xl)" className={dashboard.skeletonEnd} />
        </div>
        <Skeleton height={200} radius="var(--radius-2xl)" className={dashboard.skeletonGap} />
      </div>
    </main>
  );
}

function Panel({ rows, height }: { readonly rows: number; readonly height: number }) {
  return (
    <div className={dashboard.panel}>
      <Skeleton width="40%" height={22} />
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} height={height} radius="var(--radius-xl)" />
      ))}
    </div>
  );
}

/** The account page while it loads: notifications and saved events on the left, conversations and "O mnie" on the right. */
export function DashboardSkeleton() {
  return (
    <main className={styles.page} aria-busy="true">
      <Status />
      <div className={styles.inner}>
        <div className={dashboard.skeletonHeader}>
          <Skeleton width="50%" height={36} />
        </div>
        <div className={dashboard.columns}>
          <div className={dashboard.stack}>
            <Panel rows={3} height={56} />
            <Panel rows={3} height={96} />
          </div>
          <div className={dashboard.stack}>
            <Panel rows={2} height={64} />
            <Panel rows={2} height={20} />
          </div>
        </div>
      </div>
    </main>
  );
}

/** The profile form while it loads. */
export function ProfileSkeleton() {
  return (
    <main className={styles.page} aria-busy="true">
      <Status />
      <div className={`${styles.inner} ${dashboard.profile}`}>
        <Skeleton width={120} height={16} />
        <div className={dashboard.skeletonHeader}>
          <Skeleton width="50%" height={36} />
        </div>
        <div className={dashboard.panel}>
          <Skeleton height={68} radius="var(--radius-lg)" />
          <Skeleton height={40} />
          <Skeleton height={68} radius="var(--radius-lg)" />
          <Skeleton height={68} radius="var(--radius-lg)" />
          <Skeleton height={68} radius="var(--radius-lg)" />
          <Skeleton width={160} height={44} radius="var(--radius-lg)" />
        </div>
        <Skeleton height={120} radius="var(--radius-2xl)" className={dashboard.skeletonGap} />
      </div>
    </main>
  );
}
