'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { fieldErrors, signInFormSchema, type FieldErrors } from '../forms';
import { TEACHER_LABELS as LABELS } from '../labels';
import { withReturn } from '../returnTo';
import { requestSignIn } from '../teacherData';
import { browserClock, changeTeacherData } from '../teacherStore';
import { checkInboxHref } from './CheckInbox';
import { Field } from './Field';
import styles from './Account.module.css';

export function SignInForm({ returnTo, email }: { readonly returnTo: string; readonly email?: string }) {
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors>({});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = signInFormSchema.safeParse({ email: new FormData(event.currentTarget).get('email') });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    changeTeacherData((data) => requestSignIn(data, parsed.data.email, browserClock));
    router.push(checkInboxHref(parsed.data.email, returnTo));
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <Field name="email" label={LABELS.email} type="email" autoComplete="email" defaultValue={email} error={errors.email} />
      <button type="submit" className={styles.primary}>
        {LABELS.sendLink}
      </button>
      <p className={styles.switch}>
        {LABELS.noAccount}{' '}
        <Link href={withReturn('/rejestracja', returnTo)} className={styles.link}>
          {LABELS.register}
        </Link>
      </p>
    </form>
  );
}
