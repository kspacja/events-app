'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { TEACHER_LABELS as LABELS } from '../labels';
import { ACCOUNT_PATH, withReturn } from '../returnTo';
import { useTeacher } from '../teacherStore';
import { useUnreadNotifications } from '../useNotifications';
import styles from './AccountLink.module.css';

function PersonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
    </svg>
  );
}

function Unread() {
  const count = useUnreadNotifications();
  if (count === 0) return null;
  return (
    <span className={styles.badge}>
      <span aria-hidden="true">{count > 9 ? '9+' : count}</span>
      <span className="visually-hidden">, {LABELS.unread(count)}</span>
    </span>
  );
}

/** On the green bar: "Zaloguj się", or the teacher's account with unread notifications. */
export function AccountLink() {
  const teacher = useTeacher();
  const pathname = usePathname();
  // Storage is unknown on the server: keep the place, show nothing yet
  if (teacher === undefined) return <span className={styles.placeholder} aria-hidden="true" />;
  if (!teacher) {
    return (
      <Link href={withReturn('/logowanie', pathname)} className={styles.link}>
        <PersonIcon />
        <span className={styles.text}>{LABELS.signIn}</span>
      </Link>
    );
  }
  return (
    <Link href={ACCOUNT_PATH} className={styles.link} aria-current={pathname === ACCOUNT_PATH ? 'page' : undefined}>
      <PersonIcon />
      <span className={styles.text}>{LABELS.myAccount}</span>
      <Unread />
    </Link>
  );
}
