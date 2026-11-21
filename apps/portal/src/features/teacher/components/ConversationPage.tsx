'use client';

import Link from 'next/link';
import type { CalendarDay } from '@events/time';
import { TEACHER_LABELS as LABELS } from '../labels';
import { ACCOUNT_PATH } from '../paths';
import { AccountGate } from './AccountGate';
import { ConversationSkeleton } from './AccountSkeletons';
import { ConversationView } from './ConversationView';
import styles from './Account.module.css';

export function ConversationPage({ id, today }: { readonly id: string; readonly today: CalendarDay }) {
  return (
    <AccountGate skeleton={<ConversationSkeleton />}>
      {(account) => {
        const conversation = account.conversations.find((item) => item.id === id);
        return (
          <main className={styles.page}>
            <div className={styles.inner}>
              <Link href={ACCOUNT_PATH} className={styles.link}>
                ← {LABELS.backToAccount}
              </Link>
              {conversation ? (
                <ConversationView conversation={conversation} today={today} />
              ) : (
                <>
                  <h1 className={styles.title}>{LABELS.messages}</h1>
                  <p className={styles.lead}>{LABELS.noConversation}</p>
                </>
              )}
            </div>
          </main>
        );
      }}
    </AccountGate>
  );
}
