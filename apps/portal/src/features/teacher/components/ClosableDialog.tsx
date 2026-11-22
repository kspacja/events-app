'use client';

import type { ReactNode, RefObject } from 'react';
import { TEACHER_LABELS as LABELS } from '../labels';
import styles from './Dialog.module.css';

interface ClosableDialogProps {
  readonly ref: RefObject<HTMLDialogElement | null>;
  readonly titleId: string;
  readonly wide?: boolean;
  /** The card inside: its padding and background. */
  readonly bodyClassName: string;
  readonly children: ReactNode;
}

/** A modal the owner opens through `ref`; Esc, the close button and the backdrop close it. */
export function ClosableDialog({ ref, titleId, wide = false, bodyClassName, children }: ClosableDialogProps) {
  const close = () => ref.current?.close();
  return (
    <dialog
      ref={ref}
      className={wide ? `${styles.dialog} ${styles.wide}` : styles.dialog}
      aria-labelledby={titleId}
      // A click on the backdrop lands on the dialog itself
      onClick={(click) => {
        if (click.target === click.currentTarget) close();
      }}
    >
      <div className={`${styles.body} ${bodyClassName}`}>
        <button type="button" className={styles.close} aria-label={LABELS.close} onClick={close}>
          ×
        </button>
        {children}
      </div>
    </dialog>
  );
}
