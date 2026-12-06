'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { markDemoLogin } from '@/features/analytics/loginMethod';
import { track } from '@/features/analytics/track';
import { TEACHER_LABELS as LABELS } from '../labels';
import { signInLinkHref } from '../paths';
import { normalEmail, register } from '../teacherData';
import { browserClock, changeTeacherData, useTeacherData } from '../teacherStore';
import styles from './Account.module.css';

interface CheckInboxProps {
  readonly email: string;
  readonly onOtherEmail: () => void;
  /** The demo link leaves the dialog behind. */
  readonly onLeave?: () => void;
}

/** Prototype: stands in for the e-mail, with the newest link for this address. */
function DemoInbox({ email, onLeave }: Omit<CheckInboxProps, 'onOtherEmail'>) {
  const data = useTeacherData();
  const router = useRouter();

  // Demo only: an unknown address gets an account named after it, so a test can sign in without registering
  function createAndSignIn() {
    const { token: created } = changeTeacherData((current) => register(current, { name: email.split('@')[0], email }, browserClock));
    track('sign_up', { method: 'demo' });
    markDemoLogin();
    onLeave?.();
    if (created) router.push(signInLinkHref(created));
  }

  if (!data) return null;
  const key = normalEmail(email);
  const token = Object.entries(data.links)
    // An expired link still shows: the link page explains it and offers a new one
    .filter(([, link]) => link.email === key)
    .sort(([, a], [, b]) => b.expiresAt - a.expiresAt)[0]?.[0];
  return (
    <aside className={styles.demo} aria-label={LABELS.demoTitle}>
      <p className={styles.demoTitle}>{LABELS.demoTitle}</p>
      {token ? (
        <Link
          href={signInLinkHref(token)}
          className={styles.primary}
          onClick={() => {
            markDemoLogin();
            onLeave?.();
          }}
        >
          {LABELS.demoLink}
        </Link>
      ) : (
        <>
          <p>{LABELS.demoNoAccount}</p>
          <button type="button" className={styles.primary} onClick={createAndSignIn}>
            {LABELS.demoLink}
          </button>
        </>
      )}
    </aside>
  );
}

export function CheckInbox({ email, onOtherEmail, onLeave }: CheckInboxProps) {
  return (
    <>
      <p className={styles.lead}>{LABELS.checkInboxLead(email)}</p>
      <DemoInbox email={email} onLeave={onLeave} />
      <button type="button" className={styles.linkButton} onClick={onOtherEmail}>
        {LABELS.otherEmail}
      </button>
    </>
  );
}
