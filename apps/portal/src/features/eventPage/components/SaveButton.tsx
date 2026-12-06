'use client';

import { savedEventParams } from '@/features/analytics/eventParams';
import { track, trackEvent } from '@/features/analytics/track';
import { useTrackedEvent } from '@/features/analytics/TrackedEvent';
import { openSignIn } from '@/features/teacher/openSignIn';
import { isSaved, toggleSaved } from '@/features/teacher/teacherData';
import { browserClock, updateTeacherData, useTeacher } from '@/features/teacher/teacherStore';
import { EVENT_PAGE_LABELS as LABELS } from '../labels';
import styles from './EventPage.module.css';

interface SaveButtonProps {
  readonly eventId: string;
  readonly title: string;
  /** The look where it sits: the event page's card by default, the details dialog's footer there. */
  readonly className?: string;
  /** Lets the dialog keep only the heart on a phone; the text stays for screen readers. */
  readonly labelClassName?: string;
}

/** Saves the whole event on the teacher's account; without one, opens signing in first (stage 3.12). */
export function SaveButton({ eventId, title, className = styles.save, labelClassName }: SaveButtonProps) {
  const teacher = useTeacher();
  const saved = isSaved(teacher ?? null, eventId);
  const tracked = useTrackedEvent();

  function toggle() {
    if (teacher === undefined) return;
    if (!teacher) {
      track('auth_dialog_open', { reason: 'save' });
      openSignIn();
      return;
    }
    trackEvent(saved ? 'unsave_event' : 'save_event', tracked?.params ?? savedEventParams(eventId, title), {
      source: tracked?.source ?? 'dashboard',
    });
    updateTeacherData((data) => toggleSaved(data, { eventId, title }, browserClock));
  }

  return (
    <button type="button" className={className} aria-pressed={teacher ? saved : undefined} onClick={toggle}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" />
      </svg>
      <span className={labelClassName}>{saved ? LABELS.saved : LABELS.save}</span>
    </button>
  );
}
