'use client';

import Link from 'next/link';
import { TEACHER_LABELS as LABELS } from '../labels';
import { RETURN_PARAM, withReturn } from '../returnTo';
import { normalEmail } from '../teacherData';
import { useTeacherData } from '../teacherStore';
import styles from './Account.module.css';

export function checkInboxHref(email: string, returnTo: string): string {
  const params = new URLSearchParams({ email });
  if (returnTo !== '/konto') params.set(RETURN_PARAM, returnTo);
  return `/sprawdz-skrzynke?${params}`;
}

export function signInLinkHref(token: string, returnTo: string): string {
  const params = new URLSearchParams({ token });
  if (returnTo !== '/konto') params.set(RETURN_PARAM, returnTo);
  return `/logowanie/link?${params}`;
}

/** Prototype: stands in for the e-mail, with the newest live link for this address. */
function DemoInbox({ email, returnTo }: { readonly email: string; readonly returnTo: string }) {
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
        <Link href={signInLinkHref(token, returnTo)} className={styles.primary}>
          {LABELS.demoLink}
        </Link>
      ) : (
        <>
          <p>{LABELS.demoNoAccount}</p>
          <Link href={withReturn('/rejestracja', returnTo)} className={styles.link}>
            {LABELS.register}
          </Link>
        </>
      )}
    </aside>
  );
}

export function CheckInbox({ email, returnTo }: { readonly email: string; readonly returnTo: string }) {
  return (
    <>
      <p className={styles.lead}>{LABELS.checkInboxLead(email)}</p>
      <DemoInbox email={email} returnTo={returnTo} />
      <Link href={withReturn('/logowanie', returnTo)} className={styles.link}>
        {LABELS.otherEmail}
      </Link>
    </>
  );
}
