'use client';

import Link from 'next/link';
import { eventPageHref } from '@/features/schoolSearch/searchHref';
import { EVENT_PAGE_LABELS } from '@/features/eventPage/labels';
import { formatDayTime } from '@/lib/format';
import { TEACHER_LABELS as LABELS } from '../labels';
import type { TeacherNotification } from '../notifications';
import { markNotificationsRead } from '../teacherData';
import { updateTeacherData } from '../teacherStore';
import { conversationHref } from '../paths';
import styles from './Dashboard.module.css';
import { track } from '@/features/analytics/track';

const SHOWN = 20;

function Icon({ kind }: { readonly kind: TeacherNotification['kind'] }) {
  return (
    <span className={styles.itemIcon} data-kind={kind} aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        {kind === 'message' ? (
          <path d="M4 5h16v11H8l-4 4z" />
        ) : (
          <>
            <rect x="4" y="5" width="16" height="15" rx="2" />
            <path d="M4 10h16M9 3v4M15 3v4" />
          </>
        )}
      </svg>
    </span>
  );
}

function read(id: string) {
  updateTeacherData((data) => markNotificationsRead(data, [id]));
}

interface NotificationsListProps {
  readonly notifications: readonly TeacherNotification[];
  readonly titleId: string;
  /** Opening a notification leaves the dialog. */
  readonly onOpen: () => void;
}

/** Organizer answers and availability changes in saved events, newest first; opening one marks it read. */
export function NotificationsList({ notifications, titleId, onOpen }: NotificationsListProps) {
  const unread = notifications.filter((item) => !item.read);
  return (
    <>
      <h2 id={titleId} className={styles.panelTitle}>
        {LABELS.notifications}
      </h2>
      {/* Under the title: the dialog's close button keeps the top right corner */}
      {unread.length > 0 ? (
        <button
          type="button"
          className={`${styles.textButton} ${styles.end}`}
          onClick={() => updateTeacherData((data) => markNotificationsRead(data, unread.map(({ id }) => id)))}
        >
          {LABELS.markAllRead}
        </button>
      ) : null}
      {notifications.length === 0 ? (
        <p className={styles.empty}>{LABELS.noNotifications}</p>
      ) : (
        <ul className={styles.list}>
          {notifications.slice(0, SHOWN).map((item) => (
            <li key={item.id}>
              <Link
                href={item.kind === 'message' ? conversationHref(item.conversationId) : eventPageHref(item.eventId, item.occurrenceId)}
                className={styles.item}
                data-unread={item.read ? undefined : true}
                onClick={() => {
                  track('notification_click', { kind: item.kind });
                  read(item.id);
                  onOpen();
                }}
              >
                <Icon kind={item.kind} />
                <span className={styles.itemBody}>
                  <span className={styles.itemTitle}>
                    {item.kind === 'message' ? LABELS.answered(item.organizerName) : EVENT_PAGE_LABELS.availability[item.kind]}
                    {item.read ? null : <span className="visually-hidden"> ({LABELS.unreadMark})</span>}
                  </span>
                  <span className={styles.itemText}>
                    {item.eventTitle}
                    {item.kind === 'message' ? null : ` · ${formatDayTime(item.startsAt, 'EEEE, d MMMM')}`}
                  </span>
                </span>
                <time className={styles.itemTime} dateTime={item.at}>
                  {formatDayTime(item.at, 'd MMM')}
                </time>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
