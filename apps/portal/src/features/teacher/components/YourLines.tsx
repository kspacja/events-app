'use client';

import { useEffect, useState } from 'react';
import { z } from 'zod';
import { EVENT_PAGE_LABELS } from '@/features/eventPage/labels';
import { sharedLines } from '../profile';
import { useTeacher } from '../teacherStore';
import styles from './YourLines.module.css';

const transitSchema = z.object({ lines: z.array(z.string()) });

// Each event's lines once while the page lives; the dialog opens and closes often
const requests = new Map<string, Promise<readonly string[]>>();

function venueLines(eventId: string): Promise<readonly string[]> {
  let request = requests.get(eventId);
  if (!request) {
    request = fetch(`/api/transit/${encodeURIComponent(eventId)}`)
      .then(async (response) => (response.ok ? transitSchema.parse(await response.json()).lines : []))
      .catch(() => []);
    requests.set(eventId, request);
  }
  return request;
}

/** In the event details' header: the signed-in teacher's lines that stop near the venue; nothing without a match. */
export function YourLines({ eventId, className }: { readonly eventId: string; readonly className?: string }) {
  const teacher = useTeacher();
  const mine = teacher?.profile.lines ?? [];
  const wanted = mine.length > 0;
  const [found, setFound] = useState<{ eventId: string; lines: readonly string[] } | null>(null);

  useEffect(() => {
    if (!wanted) return;
    let current = true;
    void venueLines(eventId).then((lines) => {
      if (current) setFound({ eventId, lines });
    });
    return () => {
      current = false;
    };
  }, [eventId, wanted]);

  const shared = wanted && found?.eventId === eventId ? sharedLines(found.lines, mine) : [];
  if (shared.length === 0) return null;
  return (
    <aside className={className ? `${styles.box} ${className}` : styles.box} aria-label={EVENT_PAGE_LABELS.yourLinesTitle}>
      <span className="visually-hidden">{EVENT_PAGE_LABELS.yourLines(shared)}</span>
      <span className={styles.title} aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="5" y="3" width="14" height="15" rx="3" />
          <path d="M5 11h14M8 21l1.5-3M16 21l-1.5-3" />
        </svg>
        {EVENT_PAGE_LABELS.yourLinesTitle}
      </span>
      <span className={styles.lines} aria-hidden="true">
        {shared.map((line) => (
          <span key={line} className={styles.line}>
            {line}
          </span>
        ))}
      </span>
      <span className={styles.note} aria-hidden="true">
        {EVENT_PAGE_LABELS.yourLinesNote}
      </span>
    </aside>
  );
}
