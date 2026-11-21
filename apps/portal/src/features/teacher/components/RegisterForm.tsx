'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { fieldErrors, registrationFormSchema, type FieldErrors } from '../forms';
import { TEACHER_LABELS as LABELS } from '../labels';
import { withReturn } from '../returnTo';
import { register } from '../teacherData';
import { browserClock, changeTeacherData } from '../teacherStore';
import { checkInboxHref } from './CheckInbox';
import { Field } from './Field';
import styles from './Account.module.css';

export function RegisterForm({ returnTo }: { readonly returnTo: string }) {
  const router = useRouter();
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
    router.push(checkInboxHref(parsed.data.email, returnTo));
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <Field name="name" label={LABELS.name} autoComplete="name" error={errors.name} />
      <Field name="email" label={LABELS.email} type="email" autoComplete="email" error={errors.email} />
      <button type="submit" className={styles.primary}>
        {LABELS.register}
      </button>
      <p className={styles.switch}>
        {LABELS.haveAccount}{' '}
        <Link href={withReturn('/logowanie', returnTo)} className={styles.link}>
          {LABELS.signIn}
        </Link>
      </p>
    </form>
  );
}
