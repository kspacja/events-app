'use client';

import Link from 'next/link';
import { localDayOf } from '@events/time';
import { eventPageHref } from '@/features/schoolSearch/searchHref';
import { formatDay, formatLocalTime } from '@/lib/format';
import { TEACHER_LABELS as LABELS } from '../labels';
import type { TeacherNotification } from '../notifications';
import { markNotificationsRead } from '../teacherData';
import { updateTeacherData } from '../teacherStore';
import { conversationHref } from './ContactButton';
import styles from './Dashboard.module.css';

const SHOWN = 8;

function whenLabel(iso: string): string {
  return `${formatDay(localDayOf(iso), 'd MMM')}, ${formatLocalTime(iso)}`;
}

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

/** Organizer answers and availability changes in saved events, newest first; opening one marks it read. */
export function NotificationsPanel({ notifications }: { readonly notifications: readonly TeacherNotification[] }) {
  const unread = notifications.filter((item) => !item.read);
  return (
    <section className={styles.panel} aria-labelledby="notifications">
      <div className={styles.panelHeader}>
        <h2 id="notifications" className={styles.panelTitle}>
          {LABELS.notifications}
        </h2>
        {unread.length > 0 ? (
          <button
            type="button"
            className={styles.textButton}
            onClick={() => updateTeacherData((data) => markNotificationsRead(data, unread.map(({ id }) => id)))}
          >
            {LABELS.markAllRead}
          </button>
        ) : null}
      </div>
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
                onClick={() => read(item.id)}
              >
                <Icon kind={item.kind} />
                <span className={styles.itemBody}>
                  <span className={styles.itemTitle}>
                    {item.kind === 'message' ? LABELS.answered(item.organizerName) : LABELS.change[item.kind]}
                    {item.read ? null : <span className="visually-hidden"> ({LABELS.unreadMark})</span>}
                  </span>
                  <span className={styles.itemText}>
                    {item.eventTitle}
                    {item.kind === 'message' ? null : ` · ${formatDay(localDayOf(item.startsAt), 'EEEE, d MMMM')}, ${formatLocalTime(item.startsAt)}`}
                  </span>
                </span>
                <time className={styles.itemTime} dateTime={item.at}>
                  {whenLabel(item.at)}
                </time>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
