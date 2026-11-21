import Link from 'next/link';
import { localDayOf } from '@events/time';
import { formatDay } from '@/lib/format';
import { TEACHER_LABELS as LABELS } from '../labels';
import { unreadCount, type Conversation } from '../teacherData';
import { conversationHref } from '../paths';
import styles from './Dashboard.module.css';

/** The teacher's conversations, the one with the newest message first. */
export function ConversationsPanel({ conversations }: { readonly conversations: readonly Conversation[] }) {
  return (
    <section className={styles.panel} aria-labelledby="conversations">
      <h2 id="conversations" className={styles.panelTitle}>
        {LABELS.conversations}
      </h2>
      {conversations.length === 0 ? (
        <p className={styles.empty}>{LABELS.noConversations}</p>
      ) : (
        <ul className={styles.list}>
          {conversations.map((conversation) => {
            const last = conversation.messages.at(-1);
            const unread = unreadCount(conversation) > 0;
            return (
              <li key={conversation.id}>
                <Link href={conversationHref(conversation.id)} className={styles.item} data-unread={unread || undefined}>
                  <span className={styles.itemBody}>
                    <span className={styles.itemTitle}>
                      {conversation.organizer.name}
                      {unread ? <span className="visually-hidden"> ({LABELS.unreadMark})</span> : null}
                    </span>
                    <span className={styles.itemText}>{conversation.listing.event.title}</span>
                    {last ? <span className={styles.itemText}>{last.from === 'teacher' ? `${LABELS.you}: ${last.text}` : last.text}</span> : null}
                  </span>
                  {last ? (
                    <time className={styles.itemTime} dateTime={last.sentAt}>
                      {formatDay(localDayOf(last.sentAt), 'd MMM')}
                    </time>
                  ) : null}
                  {unread ? <span className={styles.dot} aria-hidden="true" /> : null}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
