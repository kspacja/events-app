'use client';

import type { CalendarDay } from '@events/time';
import { TEACHER_LABELS as LABELS } from '../labels';
import { signOut, type TeacherAccount } from '../teacherData';
import { updateTeacherData } from '../teacherStore';
import { useNotifications, useSavedNow } from '../useNotifications';
import { AboutPanel } from './AboutPanel';
import { AccountGate } from './AccountGate';
import { DashboardSkeleton } from './AccountSkeletons';
import { ConversationsPanel } from './ConversationsPanel';
import { NotificationsPanel } from './NotificationsPanel';
import { SavedPanel } from './SavedPanel';
import styles from './Account.module.css';
import dashboard from './Dashboard.module.css';

function Dashboard({ teacher, today, now }: { readonly teacher: TeacherAccount; readonly today: CalendarDay; readonly now: number }) {
  const saved = useSavedNow(teacher);
  const { notifications } = useNotifications();

  return (
    <main className={styles.page}>
      <div className={styles.inner}>
        <header className={dashboard.header}>
          <h1 className={styles.title}>{LABELS.greeting(teacher.name)}</h1>
          <button
            type="button"
            className={styles.secondary}
            // The gate leads back to the calendar
            onClick={() => updateTeacherData(signOut)}
          >
            {LABELS.signOut}
          </button>
        </header>
        <div className={dashboard.columns}>
          <div className={dashboard.stack}>
            <NotificationsPanel notifications={notifications} />
            <SavedPanel saved={saved} today={today} now={now} />
          </div>
          <div className={dashboard.stack}>
            <ConversationsPanel conversations={teacher.conversations} />
            <AboutPanel teacher={teacher} />
          </div>
        </div>
      </div>
    </main>
  );
}

/** The teacher's account page (stage 3.12); `today` and `now` come from the server, as on the search results. */
export function DashboardPage({ today, now }: { readonly today: CalendarDay; readonly now: number }) {
  return <AccountGate skeleton={<DashboardSkeleton />}>{(teacher) => <Dashboard teacher={teacher} today={today} now={now} />}</AccountGate>;
}
