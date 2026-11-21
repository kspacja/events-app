'use client';

import Link from 'next/link';
import { useEffect, useId, useState, type FormEvent } from 'react';
import { localDayOf } from '@events/time';
import { eventPageHref, organizerHref } from '@/features/schoolSearch/searchHref';
import { formatDay, formatLocalTime } from '@/lib/format';
import { fieldErrors, messageFormSchema, MESSAGE_MAX_LENGTH, type FieldErrors } from '../forms';
import { TEACHER_LABELS as LABELS } from '../labels';
import { markConversationRead, sendMessage, unreadCount, type Conversation } from '../teacherData';
import { browserClock, updateTeacherData } from '../teacherStore';
import styles from './Account.module.css';
import view from './ConversationView.module.css';

function sentLabel(sentAt: string): string {
  return `${formatDay(localDayOf(sentAt), 'd MMMM')}, ${formatLocalTime(sentAt)}`;
}

/** One conversation: the event it is about, the messages oldest first and the reply box. */
export function ConversationView({ conversation }: { readonly conversation: Conversation }) {
  const fieldId = useId();
  const [errors, setErrors] = useState<FieldErrors>({});
  const unread = unreadCount(conversation);

  // Opening the conversation reads it, the automatic answer to a reply too
  useEffect(() => {
    if (unread > 0) updateTeacherData((data) => markConversationRead(data, conversation.id, browserClock));
  }, [conversation.id, unread]);

  function submit(submitted: FormEvent<HTMLFormElement>) {
    submitted.preventDefault();
    const form = submitted.currentTarget;
    const parsed = messageFormSchema.safeParse({ text: new FormData(form).get('text') });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    updateTeacherData((data) => sendMessage(data, conversation.id, parsed.data.text, browserClock));
    form.reset();
  }

  const { organizer } = conversation;
  return (
    <>
      <header className={view.header}>
        <h1 className={styles.title}>{LABELS.conversationTitle(organizer.name)}</h1>
        <p className={view.about}>
          {LABELS.contactAbout}{' '}
          <Link href={eventPageHref(conversation.eventId, conversation.occurrenceId ?? undefined)} className={styles.link}>
            {conversation.eventTitle}
          </Link>
          {conversation.startsAt ? <span> · {LABELS.termOf(sentLabel(conversation.startsAt))}</span> : null}
          {organizer.slug ? (
            <>
              {' · '}
              <Link href={organizerHref(organizer.slug)} className={styles.link}>
                {organizer.name}
              </Link>
            </>
          ) : null}
        </p>
      </header>

      <ol className={view.messages} aria-label={LABELS.messages}>
        {conversation.messages.map((message) => (
          <li key={message.id} className={view.message} data-mine={message.from === 'teacher' || undefined}>
            <p className={view.meta}>
              <strong>{message.from === 'teacher' ? LABELS.you : organizer.name}</strong>
              <time dateTime={message.sentAt}>{sentLabel(message.sentAt)}</time>
            </p>
            <p className={view.text}>{message.text}</p>
          </li>
        ))}
      </ol>

      <form className={`${styles.form} ${view.reply}`} onSubmit={submit} noValidate>
        <div className={styles.field}>
          <label htmlFor={fieldId} className={styles.label}>
            {LABELS.replyLabel}
          </label>
          <textarea
            id={fieldId}
            name="text"
            className={styles.input}
            maxLength={MESSAGE_MAX_LENGTH}
            aria-invalid={errors.text ? true : undefined}
            aria-describedby={errors.text ? `${fieldId}-error` : `${fieldId}-hint`}
          />
          {errors.text ? (
            <p id={`${fieldId}-error`} className={styles.error}>
              {errors.text}
            </p>
          ) : (
            <p id={`${fieldId}-hint`} className={styles.hint}>
              {LABELS.demoReply}
            </p>
          )}
        </div>
        <button type="submit" className={`${styles.primary} ${view.send}`}>
          {LABELS.reply}
        </button>
      </form>
    </>
  );
}
