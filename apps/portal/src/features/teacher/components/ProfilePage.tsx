'use client';

import Link from 'next/link';
import { TEACHER_LABELS as LABELS } from '../labels';
import { ACCOUNT_PATH } from '../returnTo';
import { AccountGate } from './AccountGate';
import { ProfileSkeleton } from './AccountSkeletons';
import { ProfileForm } from './ProfileForm';
import styles from './Account.module.css';
import dashboard from './Dashboard.module.css';

export function ProfilePage() {
  return (
    <AccountGate skeleton={<ProfileSkeleton />}>
      {(teacher) => (
        <main className={styles.page}>
          <div className={`${styles.inner} ${dashboard.profile}`}>
            <Link href={ACCOUNT_PATH} className={styles.link}>
              ← {LABELS.backToAccount}
            </Link>
            <header className={dashboard.header}>
              <h1 className={styles.title}>{LABELS.profileTitle}</h1>
            </header>
            {/* Remounts after deleting and signing up again, so the fields start from the new account */}
            <ProfileForm key={teacher.email} teacher={teacher} />
          </div>
        </main>
      )}
    </AccountGate>
  );
}
