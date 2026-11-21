'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { localityIdSchema } from '@events/contract/localities';
import { DEFAULT_RADIUS_KM } from '@/features/locality/place';
import { rememberPlace } from '@/features/locality/placeCookies';
import { TEACHER_LABELS as LABELS } from '../labels';
import { withReturn } from '../returnTo';
import { consumeSignInLink, signedIn, type TeacherAccount } from '../teacherData';
import { browserClock, updateTeacherData, useTeacherData } from '../teacherStore';
import styles from './Account.module.css';

/** The calendar starts at the school's Miejscowość from the profile. */
export function placeCalendarAtSchool(account: TeacherAccount) {
  const id = localityIdSchema.safeParse(account.profile.school?.locality?.id);
  if (id.success) rememberPlace({ localityId: id.data, radiusKm: DEFAULT_RADIUS_KM });
}

/** The page the e-mail link opens: signs in once, then goes back where the teacher came from. */
export function SignInLink({ token, returnTo }: { readonly token: string; readonly returnTo: string }) {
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
    placeCalendarAtSchool(teacher);
    router.replace(returnTo);
  }, [teacher, returnTo, router]);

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
      <Link href={withReturn('/logowanie', returnTo)} className={styles.primary}>
        {LABELS.newLink}
      </Link>
    </>
  );
}
