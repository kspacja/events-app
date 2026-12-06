'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef } from 'react';
import { TEACHER_LABELS as LABELS } from '../labels';
import { openSignIn } from '../openSignIn';
import { ACCOUNT_PATH } from '../paths';
import type { TeacherAccount } from '../teacherData';
import { useTeacher } from '../teacherStore';
import { useNotifications } from '../useNotifications';
import { AuthDialog } from './AuthDialog';
import { ClosableDialog } from './ClosableDialog';
import { NotificationsList } from './NotificationsList';
import styles from './AccountLink.module.css';
import dashboard from './Dashboard.module.css';
import { track, trackSignedIn } from '@/features/analytics/track';

function PersonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z" />
      <path d="M10 20.5a2 2 0 0 0 4 0" />
    </svg>
  );
}

/** The bell with unread notifications, opening them in a dialog. */
function Notifications() {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const { notifications } = useNotifications();
  const unread = notifications.filter(({ read }) => !read).length;
  return (
    <>
      <button type="button" className={styles.bell} onClick={() => {
          track('notifications_open', { count: unread });
          ref.current?.showModal();
        }}
      >
        <BellIcon />
        <span className="visually-hidden">{LABELS.openNotifications}</span>
        {unread > 0 ? (
          <span className={styles.badge}>
            <span aria-hidden="true">{unread > 9 ? '9+' : unread}</span>
            <span className="visually-hidden">, {LABELS.unread(unread)}</span>
          </span>
        ) : null}
      </button>
      <ClosableDialog ref={ref} titleId={titleId} wide bodyClassName={dashboard.panel}>
        <NotificationsList notifications={notifications} titleId={titleId} onOpen={() => ref.current?.close()} />
      </ClosableDialog>
    </>
  );
}

function SignedIn({ teacher }: { readonly teacher: TeacherAccount }) {
  const pathname = usePathname();
  return (
    <span className={styles.group}>
      <Notifications />
      {/* Only the icon: names can be long and would break the bar; the name is in the label and the tooltip */}
      <Link
        href={ACCOUNT_PATH}
        className={`${styles.link} ${styles.icon}`}
        aria-current={pathname === ACCOUNT_PATH ? 'page' : undefined}
        title={teacher.name}
      >
        <PersonIcon />
        <span className="visually-hidden">
          {LABELS.myAccount}: {teacher.name}
        </span>
      </Link>
    </span>
  );
}

/** On the green bar: "Zaloguj się" opening the sign-in dialog, or the account icon with the notifications bell. */
export function AccountLink() {
  const teacher = useTeacher();
  // On every page's bar, so GA always knows whether the clicks come from a signed-in teacher
  useEffect(() => {
    if (teacher !== undefined) trackSignedIn(teacher !== null);
  }, [teacher]);
  // Storage is unknown on the server: keep the place, show nothing yet
  if (teacher === undefined) return <span className={styles.placeholder} aria-hidden="true" />;
  if (teacher) return <SignedIn teacher={teacher} />;
  return (
    <>
      <button
        type="button"
        className={styles.link}
        onClick={() => {
          track('auth_dialog_open', { reason: 'bar' });
          openSignIn();
        }}
      >
        <PersonIcon />
        <span className={styles.text}>{LABELS.signIn}</span>
      </button>
      <AuthDialog />
    </>
  );
}
