'use client';

import { useState } from 'react';
import { TEACHER_LABELS as LABELS } from '../labels';
import { CheckInbox } from './CheckInbox';
import { DemoAccount } from './DemoAccount';
import { RegisterForm } from './RegisterForm';
import { SignInForm } from './SignInForm';
import styles from './Account.module.css';

type Step = { readonly kind: 'signIn'; readonly email?: string } | { readonly kind: 'register' } | { readonly kind: 'sent'; readonly email: string };

const TITLES = { signIn: LABELS.signInTitle, register: LABELS.registerTitle, sent: LABELS.checkInboxTitle } as const;

interface AuthPanelProps {
  /** h2 in the dialog, h1 on the sign-in page. */
  readonly heading: 'h1' | 'h2';
  readonly titleId?: string;
  readonly onLeave?: () => void;
}

/** Signing in, registering and "check your inbox", one after another in one place (stage 3.12). */
export function AuthPanel({ heading: Heading, titleId, onLeave }: AuthPanelProps) {
  const [step, setStep] = useState<Step>({ kind: 'signIn' });
  const sent = (email: string) => setStep({ kind: 'sent', email });
  return (
    <>
      <Heading id={titleId} className={styles.title}>
        {TITLES[step.kind]}
      </Heading>
      {step.kind === 'signIn' ? (
        <>
          <p className={styles.lead}>{LABELS.signInLead}</p>
          <SignInForm email={step.email} onSent={sent} onRegister={() => setStep({ kind: 'register' })} />
          <DemoAccount onLeave={onLeave} />
        </>
      ) : null}
      {step.kind === 'register' ? (
        <>
          <p className={styles.lead}>{LABELS.registerLead}</p>
          <RegisterForm onSent={sent} onSignIn={() => setStep({ kind: 'signIn' })} />
          <DemoAccount onLeave={onLeave} />
        </>
      ) : null}
      {step.kind === 'sent' ? (
        <CheckInbox
          email={step.email}
          onOtherEmail={() => setStep({ kind: 'signIn', email: step.email })}
          onLeave={onLeave}
        />
      ) : null}
    </>
  );
}
