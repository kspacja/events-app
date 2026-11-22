'use client';

import { sharedLines } from '@/features/teacher/profile';
import { useTeacher } from '@/features/teacher/teacherStore';
import { EVENT_PAGE_LABELS as LABELS } from '../labels';
import styles from './EventPage.module.css';

/** The lines stopping near the venue; those the signed-in teacher takes stay green, the rest go grey, with a sentence saying so. */
export function TransitLines({ lines }: { readonly lines: readonly string[] }) {
  const teacher = useTeacher();
  const mine = new Set(teacher ? sharedLines(lines, teacher.profile.lines) : []);
  return (
    <>
      <span className={styles.linesLabel}>{LABELS.lines}</span>
      <ul className={styles.lines} data-has-mine={mine.size > 0 || undefined}>
        {lines.map((line) => (
          <li key={line} className={styles.line} data-mine={mine.has(line) || undefined}>
            {line}
            {mine.has(line) ? <span className="visually-hidden"> ({LABELS.yourLine})</span> : null}
          </li>
        ))}
      </ul>
      {mine.size > 0 ? <p className={styles.yourLines}>{LABELS.yourLines([...mine])}</p> : null}
    </>
  );
}
