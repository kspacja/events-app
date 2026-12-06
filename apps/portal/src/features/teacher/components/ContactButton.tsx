'use client';

import { useRouter } from 'next/navigation';
import { useId, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import type { OccurrenceListing } from '@events/contract/listing';
import { eventParamsOf } from '@/features/analytics/eventParams';
import { track, trackEvent } from '@/features/analytics/track';
import { useTrackedEvent } from '@/features/analytics/TrackedEvent';
import { formatDayTime } from '@/lib/format';
import { readMessage } from '../forms';
import { TEACHER_LABELS as LABELS } from '../labels';
import { openSignIn } from '../openSignIn';
import { conversationHref } from '../paths';
import { conversationAbout, sendMessage, startConversation } from '../teacherData';
import { browserClock, changeTeacherData, useTeacher } from '../teacherStore';
import { ClosableDialog } from './ClosableDialog';
import { MessageField } from './MessageField';
import styles from './Account.module.css';
import contact from './ContactButton.module.css';

/** The organizer as the teacher sees them; an event without one is written to its venue. */
function organizerOf(listing: OccurrenceListing) {
  return listing.event.organizer ?? { slug: null, name: listing.venue.name };
}

/** "Skontaktuj się": a message to the organizer about this occurrence, in the event's conversation (stage 3.12). */
export function ContactButton({ listing, className, label }: { readonly listing: OccurrenceListing; readonly className: string; readonly label: string }) {
  const router = useRouter();
  const teacher = useTeacher();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [error, setError] = useState<string>();
  const organizer = organizerOf(listing);
  const { event, startsAt } = listing;
  const source = useTrackedEvent()?.source ?? 'dialog';

  function open() {
    if (teacher === undefined) return;
    trackEvent('contact_click', eventParamsOf(listing), { source });
    if (!teacher) {
      track('auth_dialog_open', { reason: 'contact' });
      openSignIn();
      return;
    }
    setError(undefined);
    ref.current?.showModal();
  }

  function submit(submitted: FormEvent<HTMLFormElement>) {
    submitted.preventDefault();
    const message = readMessage(submitted.currentTarget);
    if ('error' in message) {
      setError(message.error);
      return;
    }
    // One conversation per event: a second question goes on in the same one, about this occurrence
    const { id } = changeTeacherData((data) => {
      const existing = conversationAbout(teacher ?? null, event.id);
      if (existing) return { data: sendMessage(data, existing.id, message.text, browserClock, listing), id: existing.id };
      return startConversation(data, { listing, organizer }, message.text, browserClock);
    });
    trackEvent('message_sent', eventParamsOf(listing), { message_length: message.text.length }, source);
    ref.current?.close();
    router.push(conversationHref(id));
  }

  const dialog = (
    <ClosableDialog ref={ref} titleId={titleId} bodyClassName={styles.card}>
      <form className={styles.form} onSubmit={submit} noValidate>
        <h2 id={titleId} className={contact.title}>
          {LABELS.contactTitle(organizer.name)}
        </h2>
        <p className={contact.about}>
          <span className={contact.aboutLabel}>{LABELS.contactAbout}</span>
          <strong>{event.title}</strong>
          <span>{formatDayTime(startsAt, 'EEEE, d MMMM')}</span>
        </p>
        <MessageField id={`${titleId}-text`} label={LABELS.message} hint={LABELS.messageHint} error={error} />
        <div className={contact.buttons}>
          <button type="button" className={styles.secondary} onClick={() => ref.current?.close()}>
            {LABELS.cancel}
          </button>
          <button type="submit" className={styles.primary}>
            {LABELS.send}
          </button>
        </div>
      </form>
    </ClosableDialog>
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
