'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import { CALENDAR_PATH } from '@/features/schools/schoolsHref';
import { SIGN_IN_PATH } from '../paths';
import type { TeacherAccount } from '../teacherData';
import { useTeacher } from '../teacherStore';

/**
 * The account pages: the skeleton until the browser's storage is read, signing in for a guest, else the page.
 * Signing out or deleting the account here (or in another tab) leads back to the calendar.
 */
export function AccountGate({ skeleton, children }: { readonly skeleton: ReactNode; readonly children: (account: TeacherAccount) => ReactNode }) {
  const teacher = useTeacher();
  const router = useRouter();
  const wasSignedIn = useRef(false);

  useEffect(() => {
    if (teacher) wasSignedIn.current = true;
    else if (teacher === null) router.replace(wasSignedIn.current ? CALENDAR_PATH : SIGN_IN_PATH);
  }, [teacher, router]);

  return teacher ? children(teacher) : skeleton;
}
