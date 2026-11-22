'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { onOpenSignIn } from '../openSignIn';
import { AuthPanel } from './AuthPanel';
import { ClosableDialog } from './ClosableDialog';
import styles from './Account.module.css';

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

  return (
    <ClosableDialog ref={ref} titleId={titleId} bodyClassName={styles.card}>
      <AuthPanel key={opening} heading="h2" titleId={titleId} onLeave={() => ref.current?.close()} />
    </ClosableDialog>
  );
}
