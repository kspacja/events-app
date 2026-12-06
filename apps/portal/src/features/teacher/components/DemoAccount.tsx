'use client';

import { useRouter } from 'next/navigation';
import { markDemoLogin } from '@/features/analytics/loginMethod';
import { track } from '@/features/analytics/track';
import { TEACHER_LABELS as LABELS } from '../labels';
import { signInLinkHref } from '../paths';
import { register } from '../teacherData';
import { browserClock, changeTeacherData } from '../teacherStore';
import styles from './Account.module.css';

const DEMO_ACCOUNT = { name: 'Nauczyciel demo', email: 'demo@wydarzenia.test' };

/** Prototype: straight into a sample account, set up in this browser on first use. */
export function DemoAccount({ onLeave }: { readonly onLeave?: () => void }) {
  const router = useRouter();

  function enter() {
    const { token, created } = changeTeacherData((current) => ({
      ...register(current, DEMO_ACCOUNT, browserClock),
      created: !current.accounts[DEMO_ACCOUNT.email],
    }));
    if (created) track('sign_up', { method: 'demo' });
    markDemoLogin();
    onLeave?.();
    if (token) router.push(signInLinkHref(token));
  }

  return (
    <aside className={styles.demo} aria-label={LABELS.demoTitle}>
      <p className={styles.demoTitle}>{LABELS.demoTitle}</p>
      <p>{LABELS.demoAccountLead}</p>
      <button type="button" className={styles.primary} onClick={enter}>
        {LABELS.demoAccount}
      </button>
    </aside>
  );
}
