'use client';

import { useRouter } from 'next/navigation';
import { useId, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import type { OccurrenceListing } from '@events/contract/listing';
import { localDayOf } from '@events/time';
import { formatDay, formatLocalTime } from '@/lib/format';
import { fieldErrors, messageFormSchema, MESSAGE_MAX_LENGTH, type FieldErrors } from '../forms';
import { TEACHER_LABELS as LABELS } from '../labels';
import { withReturn } from '../returnTo';
import { sendMessage, startConversation } from '../teacherData';
import { browserClock, changeTeacherData, useTeacher } from '../teacherStore';
import styles from './Account.module.css';
import dialogStyles from './ContactButton.module.css';

export function conversationHref(id: string): string {
  return `/konto/wiadomosci/${id}`;
}

/** The organizer as the teacher sees them; an event without one is written to its venue. */
export function organizerOf(listing: OccurrenceListing) {
  return listing.event.organizer ?? { slug: null, name: listing.venue.name };
}

/** "Skontaktuj się": a message to the organizer about this occurrence, in the event's conversation (stage 3.12). */
export function ContactButton({ listing, className, label }: { readonly listing: OccurrenceListing; readonly className: string; readonly label: string }) {
  const router = useRouter();
  const teacher = useTeacher();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [errors, setErrors] = useState<FieldErrors>({});
  const organizer = organizerOf(listing);
  const { event, startsAt } = listing;

  function open() {
    if (teacher === undefined) return;
    if (!teacher) {
      router.push(withReturn('/logowanie', `${window.location.pathname}${window.location.search}`));
      return;
    }
    setErrors({});
    ref.current?.showModal();
  }

  function submit(submitted: FormEvent<HTMLFormElement>) {
    submitted.preventDefault();
    const parsed = messageFormSchema.safeParse({ text: new FormData(submitted.currentTarget).get('text') });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    // One conversation per event: a second question goes on in the same one
    const { id } = changeTeacherData((data) => {
      const existing = teacher?.conversations.find(({ eventId }) => eventId === event.id);
      if (existing) return { data: sendMessage(data, existing.id, parsed.data.text, browserClock), id: existing.id };
      return startConversation(
        data,
        { eventId: event.id, eventTitle: event.title, occurrenceId: listing.occurrenceId, startsAt, organizer },
        parsed.data.text,
        browserClock,
      );
    });
    ref.current?.close();
    router.push(conversationHref(id));
  }

  const dialog = (
    <dialog ref={ref} className={dialogStyles.dialog} aria-labelledby={titleId}>
      <form className={styles.form} onSubmit={submit} noValidate>
        <h2 id={titleId} className={dialogStyles.title}>
          {LABELS.contactTitle(organizer.name)}
        </h2>
        <p className={dialogStyles.about}>
          <span className={dialogStyles.aboutLabel}>{LABELS.contactAbout}</span>
          <strong>{event.title}</strong>
          <span>
            {formatDay(localDayOf(startsAt), 'EEEE, d MMMM')}, {formatLocalTime(startsAt)}
          </span>
        </p>
        <div className={styles.field}>
          <label htmlFor={`${titleId}-text`} className={styles.label}>
            {LABELS.message}
          </label>
          <p id={`${titleId}-hint`} className={styles.hint}>
            {LABELS.messageHint}
          </p>
          <textarea
            id={`${titleId}-text`}
            name="text"
            className={styles.input}
            maxLength={MESSAGE_MAX_LENGTH}
            aria-invalid={errors.text ? true : undefined}
            aria-describedby={errors.text ? `${titleId}-hint ${titleId}-error` : `${titleId}-hint`}
          />
          {errors.text ? (
            <p id={`${titleId}-error`} className={styles.error}>
              {errors.text}
            </p>
          ) : null}
        </div>
        <div className={dialogStyles.buttons}>
          <button type="button" className={styles.secondary} onClick={() => ref.current?.close()}>
            {LABELS.cancel}
          </button>
          <button type="submit" className={styles.primary}>
            {LABELS.send}
          </button>
        </div>
      </form>
    </dialog>
  );

  return (
    <>
      <button type="button" className={className} onClick={open}>
        {label}
      </button>
      {/* Outside any dialog it opens from (the event details), so clicks and Esc stay its own */}
      {teacher ? createPortal(dialog, document.body) : null}
    </>
  );
}
