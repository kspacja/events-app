'use client';

import { useMemo } from 'react';
import { notificationsOf, type TeacherNotification } from './notifications';
import type { TeacherAccount } from './teacherData';
import { useTeacher } from './teacherStore';
import { useSavedNow } from './useSavedNow';

export function useNotifications(): { readonly account: TeacherAccount | null | undefined; readonly notifications: readonly TeacherNotification[] } {
  const account = useTeacher();
  const saved = useSavedNow(account);
  const events = saved.status === 'ready' ? saved.events : null;
  const notifications = useMemo(() => (account ? notificationsOf(account, events ?? []) : []), [account, events]);
  return { account, notifications };
}
