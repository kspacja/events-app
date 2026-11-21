'use client';

import { useState, type FormEvent } from 'react';
import { fieldErrors, signInFormSchema, type FieldErrors } from '../forms';
import { TEACHER_LABELS as LABELS } from '../labels';
import { requestSignIn } from '../teacherData';
import { browserClock, changeTeacherData } from '../teacherStore';
import { Field } from './Field';
import styles from './Account.module.css';

interface SignInFormProps {
  readonly email?: string;
  readonly onSent: (email: string) => void;
  readonly onRegister: () => void;
}

export function SignInForm({ email, onSent, onRegister }: SignInFormProps) {
  const [errors, setErrors] = useState<FieldErrors>({});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = signInFormSchema.safeParse({ email: new FormData(event.currentTarget).get('email') });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    changeTeacherData((data) => requestSignIn(data, parsed.data.email, browserClock));
    onSent(parsed.data.email);
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <Field name="email" label={LABELS.email} type="email" autoComplete="email" defaultValue={email} error={errors.email} />
      <button type="submit" className={styles.primary}>
        {LABELS.sendLink}
      </button>
      <p className={styles.switch}>
        {LABELS.noAccount}{' '}
        <button type="button" className={styles.linkButton} onClick={onRegister}>
          {LABELS.register}
        </button>
      </p>
    </form>
  );
}
