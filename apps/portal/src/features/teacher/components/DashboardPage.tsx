'use client';

import Link from 'next/link';
import type { CalendarDay } from '@events/time';
import { TEACHER_LABELS as LABELS } from '../labels';
import { signOut, type TeacherAccount } from '../teacherData';
import { updateTeacherData } from '../teacherStore';
import { useSavedNow } from '../useSavedNow';
import { CALENDAR_PATH } from '@/features/schools/schoolsHref';
import { AboutPanel } from './AboutPanel';
import { AccountGate } from './AccountGate';
import { DashboardSkeleton } from './AccountSkeletons';
import { ConversationsPanel } from './ConversationsPanel';
import { SavedPanel } from './SavedPanel';
import styles from './Account.module.css';
import dashboard from './Dashboard.module.css';
import { track } from '@/features/analytics/track';

function Dashboard({ teacher, today, now }: { readonly teacher: TeacherAccount; readonly today: CalendarDay; readonly now: number }) {
  const saved = useSavedNow(teacher);

  return (
    <main className={styles.page}>
      <div className={styles.inner}>
        <header className={dashboard.header}>
          <div>
            <p className={dashboard.eyebrow}>{LABELS.yourAccount}</p>
            <h1 className={styles.title}>{teacher.name}</h1>
          </div>
          <button
            type="button"
            className={styles.secondary}
            // The gate leads back to the calendar
            onClick={() => {
              track('logout', {});
              updateTeacherData(signOut);
            }}
          >
            {LABELS.signOut}
          </button>
        </header>
        <section className={dashboard.cta} aria-labelledby="cta">
          <div>
            <h2 id="cta" className={dashboard.ctaTitle}>
              {LABELS.ctaTitle}
            </h2>
            <p className={dashboard.ctaLead}>{LABELS.ctaLead}</p>
          </div>
          <Link href={CALENDAR_PATH} className={dashboard.ctaButton}>
            {LABELS.ctaButton}
          </Link>
        </section>
        <div className={dashboard.columns}>
          <div className={dashboard.stack}>
            <SavedPanel saved={saved} today={today} now={now} />
            <ConversationsPanel conversations={teacher.conversations} />
          </div>
          <div className={dashboard.stack}>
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
