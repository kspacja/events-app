'use client';

import Link from 'next/link';
import { TEACHER_LABELS as LABELS } from '../labels';
import { signInLinkHref } from '../paths';
import { normalEmail } from '../teacherData';
import { useTeacherData } from '../teacherStore';
import styles from './Account.module.css';

interface CheckInboxProps {
  readonly email: string;
  readonly onOtherEmail: () => void;
  readonly onRegister: () => void;
  /** The demo link leaves the dialog behind. */
  readonly onLeave?: () => void;
}

/** Prototype: stands in for the e-mail, with the newest link for this address. */
function DemoInbox({ email, onRegister, onLeave }: Omit<CheckInboxProps, 'onOtherEmail'>) {
  const data = useTeacherData();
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
        <Link href={signInLinkHref(token)} className={styles.primary} onClick={onLeave}>
          {LABELS.demoLink}
        </Link>
      ) : (
        <>
          <p>{LABELS.demoNoAccount}</p>
          <button type="button" className={styles.linkButton} onClick={onRegister}>
            {LABELS.register}
          </button>
        </>
      )}
    </aside>
  );
}

export function CheckInbox({ email, onOtherEmail, onRegister, onLeave }: CheckInboxProps) {
  return (
    <>
      <p className={styles.lead}>{LABELS.checkInboxLead(email)}</p>
      <DemoInbox email={email} onRegister={onRegister} onLeave={onLeave} />
      <button type="button" className={styles.linkButton} onClick={onOtherEmail}>
        {LABELS.otherEmail}
      </button>
    </>
  );
}
