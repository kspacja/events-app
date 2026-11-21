'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import { withReturn } from '../returnTo';
import type { TeacherAccount } from '../teacherData';
import { useTeacher } from '../teacherStore';

const SIGNED_OUT_PATH = '/dla-szkol/miesiac';

/**
 * The account pages: the skeleton until the browser's storage is read, signing in for a guest, else the page.
 * Signing out or deleting the account here (or in another tab) leads back to the calendar.
 */
export function AccountGate({ skeleton, children }: { readonly skeleton: ReactNode; readonly children: (account: TeacherAccount) => ReactNode }) {
  const teacher = useTeacher();
  const router = useRouter();
  const pathname = usePathname();
  const wasSignedIn = useRef(false);

  useEffect(() => {
    if (teacher) wasSignedIn.current = true;
    else if (teacher === null) router.replace(wasSignedIn.current ? SIGNED_OUT_PATH : withReturn('/logowanie', pathname));
  }, [teacher, pathname, router]);

  return teacher ? children(teacher) : skeleton;
}
