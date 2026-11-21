'use client';

import Link from 'next/link';
import { TEACHER_LABELS as LABELS } from '../labels';
import { ACCOUNT_PATH } from '../returnTo';
import { AccountGate } from './AccountGate';
import { ConversationSkeleton } from './AccountSkeletons';
import { ConversationView } from './ConversationView';
import styles from './Account.module.css';

export function ConversationPage({ id }: { readonly id: string }) {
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
                <ConversationView conversation={conversation} />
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
