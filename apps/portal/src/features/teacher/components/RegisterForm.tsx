'use client';

import { useState, type FormEvent } from 'react';
import { fieldErrors, registrationFormSchema, type FieldErrors } from '../forms';
import { TEACHER_LABELS as LABELS } from '../labels';
import { register } from '../teacherData';
import { browserClock, changeTeacherData } from '../teacherStore';
import { Field } from './Field';
import styles from './Account.module.css';
import { track } from '@/features/analytics/track';

export function RegisterForm({ onSent, onSignIn }: { readonly onSent: (email: string) => void; readonly onSignIn: () => void }) {
  const [errors, setErrors] = useState<FieldErrors>({});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = registrationFormSchema.safeParse({ name: form.get('name'), email: form.get('email') });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    changeTeacherData((data) => register(data, parsed.data, browserClock));
    track('sign_up', { method: 'email_link' });
    onSent(parsed.data.email);
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <Field name="name" label={LABELS.name} hint={LABELS.nameHint} autoComplete="organization" error={errors.name} />
      <Field name="email" label={LABELS.email} type="email" autoComplete="email" error={errors.email} />
      <button type="submit" className={styles.primary}>
        {LABELS.register}
      </button>
      <p className={styles.switch}>
        {LABELS.haveAccount}{' '}
        <button type="button" className={styles.linkButton} onClick={onSignIn}>
          {LABELS.signIn}
        </button>
      </p>
    </form>
  );
}
