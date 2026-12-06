'use client';

import { useEffect, useId, useState, type FormEvent } from 'react';
import type { CalendarDay } from '@events/time';
import { ResultRowLink } from '@/features/schoolSearch/components/ResultsList';
import { eventPageHref } from '@/features/schoolSearch/searchHref';
import { formatDayTime } from '@/lib/format';
import { readMessage } from '../forms';
import { TEACHER_LABELS as LABELS } from '../labels';
import { markConversationRead, sendMessage, unreadCount, type Conversation } from '../teacherData';
import { browserClock, updateTeacherData } from '../teacherStore';
import { MessageField } from './MessageField';
import styles from './Account.module.css';
import view from './ConversationView.module.css';
import { track, trackEvent } from '@/features/analytics/track';
import { eventParamsOf } from '@/features/analytics/eventParams';

/** One conversation: the occurrence it is about now, the messages oldest first and the reply box. */
export function ConversationView({ conversation, today }: { readonly conversation: Conversation; readonly today: CalendarDay }) {
  const fieldId = useId();
  const [error, setError] = useState<string>();
  const unread = unreadCount(conversation);

  useEffect(() => {
    track('conversation_open', { unread });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversation.id]);

  // Opening the conversation reads it, the automatic answer to a reply too
  useEffect(() => {
    if (unread > 0) updateTeacherData((data) => markConversationRead(data, conversation.id, browserClock));
  }, [conversation.id, unread]);

  function submit(submitted: FormEvent<HTMLFormElement>) {
    submitted.preventDefault();
    const form = submitted.currentTarget;
    const message = readMessage(form);
    if ('error' in message) {
      setError(message.error);
      return;
    }
    setError(undefined);
    updateTeacherData((data) => sendMessage(data, conversation.id, message.text, browserClock));
    trackEvent('message_sent', eventParamsOf(conversation.listing), { message_length: message.text.length, source: 'dashboard' });
    form.reset();
  }

  const { organizer, listing } = conversation;
  return (
    <>
      <header className={view.header}>
        <h1 className={styles.title}>{LABELS.conversationTitle(organizer.name)}</h1>
        <p className={view.about}>{LABELS.contactAbout}</p>
        <ResultRowLink listing={listing} today={today} href={eventPageHref(listing.event.id, listing.occurrenceId)} />
      </header>

      <ol className={view.messages} aria-label={LABELS.messages}>
        {conversation.messages.map((message) => (
          <li key={message.id} className={view.message} data-mine={message.from === 'teacher' || undefined}>
            <p className={view.meta}>
              <strong>{message.from === 'teacher' ? LABELS.you : organizer.name}</strong>
              <time dateTime={message.sentAt}>{formatDayTime(message.sentAt, 'd MMMM')}</time>
            </p>
            {message.termStartsAt ? <p className={view.term}>{LABELS.termOf(formatDayTime(message.termStartsAt, 'EEEE, d MMMM'))}</p> : null}
            <p className={view.text}>{message.text}</p>
          </li>
        ))}
      </ol>

      <form className={`${styles.form} ${view.reply}`} onSubmit={submit} noValidate>
        <MessageField id={fieldId} label={LABELS.replyLabel} hint={LABELS.demoReply} error={error} />
        <button type="submit" className={`${styles.primary} ${view.send}`}>
          {LABELS.reply}
        </button>
      </form>
    </>
  );
}
