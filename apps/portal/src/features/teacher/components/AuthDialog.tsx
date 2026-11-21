'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { TEACHER_LABELS as LABELS } from '../labels';
import { onOpenSignIn } from '../openSignIn';
import { AuthPanel } from './AuthPanel';
import styles from './Account.module.css';
import dialogStyles from './Dialog.module.css';

/** The sign-in dialog; the bar's button and the save and contact buttons open it. Each opening starts from signing in. */
export function AuthDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [opening, setOpening] = useState(0);

  useEffect(
    () =>
      onOpenSignIn(() => {
        setOpening((count) => count + 1);
        ref.current?.showModal();
      }),
    [],
  );

  const close = () => ref.current?.close();
  return (
    <dialog
      ref={ref}
      className={dialogStyles.dialog}
      aria-labelledby={titleId}
      // A click on the backdrop lands on the dialog itself
      onClick={(click) => {
        if (click.target === click.currentTarget) close();
      }}
    >
      <div className={`${dialogStyles.body} ${styles.card}`}>
        <button type="button" className={dialogStyles.close} aria-label={LABELS.close} onClick={close}>
          ×
        </button>
        <AuthPanel key={opening} heading="h2" titleId={titleId} onLeave={close} />
      </div>
    </dialog>
  );
}
