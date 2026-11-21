'use client';

import { useEffect, useMemo, useState } from 'react';
import { notificationsOf, type TeacherNotification } from './notifications';
import { savedOverviewSchema, type SavedEventNow } from './savedContract';
import type { TeacherAccount } from './teacherData';
import { useTeacher } from './teacherStore';

// One request per set of saved events while the page lives; the bar and the account page share it
const requests = new Map<string, Promise<SavedEventNow[] | null>>();

function fetchSaved(key: string): Promise<SavedEventNow[] | null> {
  let request = requests.get(key);
  if (!request) {
    request = fetch(`/api/saved?${new URLSearchParams({ ids: key })}`)
      .then(async (response) => (response.ok ? savedOverviewSchema.parse(await response.json()).events : null))
      .catch(() => null);
    requests.set(key, request);
    // A failure is asked again next time
    void request.then((result) => {
      if (result === null) requests.delete(key);
    });
  }
  return request;
}

export type SavedState = { readonly status: 'loading' } | { readonly status: 'failed' } | { readonly status: 'ready'; readonly events: readonly SavedEventNow[] };

const NO_SAVED: SavedState = { status: 'ready', events: [] };

/** The account's saved events as they are now. */
export function useSavedNow(account: TeacherAccount | null | undefined): SavedState {
  const key = account?.saved.map(({ eventId }) => eventId).sort().join(',') ?? '';
  const [result, setResult] = useState<{ key: string; state: SavedState } | null>(null);

  useEffect(() => {
    if (!key) return;
    let current = true;
    void fetchSaved(key).then((events) => {
      if (current) setResult({ key, state: events ? { status: 'ready', events } : { status: 'failed' } });
    });
    return () => {
      current = false;
    };
  }, [key]);

  if (!key) return NO_SAVED;
  return result?.key === key ? result.state : { status: 'loading' };
}

export function useNotifications(): { readonly account: TeacherAccount | null | undefined; readonly notifications: readonly TeacherNotification[] } {
  const account = useTeacher();
  const saved = useSavedNow(account);
  const events = saved.status === 'ready' ? saved.events : null;
  const notifications = useMemo(() => (account ? notificationsOf(account, events ?? []) : []), [account, events]);
  return { account, notifications };
}

export function useUnreadNotifications(): number {
  return useNotifications().notifications.filter(({ read }) => !read).length;
}
