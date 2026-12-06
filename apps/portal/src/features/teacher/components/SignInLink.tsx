'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { takeLoginMethod } from '@/features/analytics/loginMethod';
import { track } from '@/features/analytics/track';
import { placeCalendarAtAddress } from '../calendarPlace';
import { TEACHER_LABELS as LABELS } from '../labels';
import { ACCOUNT_PATH, SIGN_IN_PATH } from '../paths';
import { consumeSignInLink, signedIn } from '../teacherData';
import { browserClock, updateTeacherData, useTeacherData } from '../teacherStore';
import styles from './Account.module.css';

/** The page the e-mail link opens: signs in once, then goes to the account page. */
export function SignInLink({ token }: { readonly token: string }) {
  const router = useRouter();
  const data = useTeacherData();
  const teacher = data ? signedIn(data) : null;
  const pending = data ? token in data.links : true;
  const left = useRef(false);

  // Using the link removes it, an expired one too; the store then shows who signed in, if anyone
  useEffect(() => {
    updateTeacherData((current) => (token in current.links ? consumeSignInLink(current, token, browserClock).data : current));
  }, [token]);

  useEffect(() => {
    if (!teacher || left.current) return;
    left.current = true;
    track('login', { method: takeLoginMethod() });
    placeCalendarAtAddress(teacher);
    router.replace(ACCOUNT_PATH);
  }, [teacher, router]);

  if (pending || teacher) {
    return (
      <>
        <h1 className="visually-hidden">{LABELS.signInTitle}</h1>
        <p role="status" className={styles.lead}>
          {LABELS.signingIn}
        </p>
      </>
    );
  }
  return (
    <>
      <h1 className={styles.title}>{LABELS.badLinkTitle}</h1>
      <p className={styles.lead}>{LABELS.badLinkLead}</p>
      <Link href={SIGN_IN_PATH} className={styles.primary}>
        {LABELS.newLink}
      </Link>
    </>
  );
}
