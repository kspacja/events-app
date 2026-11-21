'use client';

import { useId, useRef, useState, type FormEvent } from 'react';
import { registrationFormSchema, fieldErrors, type FieldErrors } from '../forms';
import { TEACHER_LABELS as LABELS } from '../labels';
import { parseLines } from '../profile';
import { deleteAccount, signedIn, updateProfile, type TeacherAccount } from '../teacherData';
import { readTeacherData, updateTeacherData } from '../teacherStore';
import { Field } from './Field';
import { LocalityField, type ChosenLocality } from './LocalityField';
import { placeCalendarAtSchool } from './SignInLink';
import styles from './Account.module.css';
import dashboard from './Dashboard.module.css';

const nameSchema = registrationFormSchema.pick({ name: true });

/** The teacher's name, the optional school address and lines, and deleting the account (stage 3.12). */
export function ProfileForm({ teacher }: { readonly teacher: TeacherAccount }) {
  const deleteRef = useRef<HTMLDialogElement>(null);
  const deleteTitleId = useId();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saved, setSaved] = useState(false);
  const [locality, setLocality] = useState<ChosenLocality | null>(teacher.profile.school?.locality ?? null);

  function submit(submitted: FormEvent<HTMLFormElement>) {
    submitted.preventDefault();
    const form = new FormData(submitted.currentTarget);
    const parsed = nameSchema.safeParse({ name: form.get('name') });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      setSaved(false);
      return;
    }
    const street = String(form.get('street') ?? '').trim();
    const school = street || locality ? { street, locality } : null;
    updateTeacherData((data) => updateProfile(data, { name: parsed.data.name, profile: { school, lines: parseLines(String(form.get('lines') ?? '')) } }));
    const account = signedIn(readTeacherData());
    if (account) placeCalendarAtSchool(account);
    setErrors({});
    setSaved(true);
  }

  // The gate leads back to the calendar
  function remove() {
    updateTeacherData(deleteAccount);
  }

  return (
    <>
      <form className={`${dashboard.panel} ${styles.form}`} onSubmit={submit} noValidate>
        <Field name="name" label={LABELS.name} autoComplete="name" defaultValue={teacher.name} error={errors.name} />
        <div className={styles.field}>
          <span className={styles.label}>{LABELS.email}</span>
          <p className={styles.lead}>{teacher.email}</p>
          <p className={styles.hint}>{LABELS.emailNote}</p>
        </div>
        <fieldset className={dashboard.fieldset}>
          <legend className={dashboard.legend}>{LABELS.optional}</legend>
          <p className={styles.hint}>{LABELS.optionalHint}</p>
          <Field name="street" label={LABELS.street} autoComplete="street-address" defaultValue={teacher.profile.school?.street} />
          <LocalityField value={locality} onChange={setLocality} />
          <Field name="lines" label={LABELS.linesField} hint={LABELS.linesHint} defaultValue={teacher.profile.lines.join(', ')} />
        </fieldset>
        <div className={dashboard.formEnd}>
          <button type="submit" className={styles.primary}>
            {LABELS.saveProfile}
          </button>
          <p role="status" className={dashboard.savedNote}>
            {saved ? LABELS.savedProfile : ''}
          </p>
        </div>
      </form>

      <section className={`${dashboard.panel} ${dashboard.danger}`} aria-labelledby="delete">
        <h2 id="delete" className={dashboard.panelTitle}>
          {LABELS.deleteTitle}
        </h2>
        <p className={dashboard.empty}>{LABELS.deleteLead}</p>
        <button type="button" className={styles.danger} onClick={() => deleteRef.current?.showModal()}>
          {LABELS.deleteTitle}
        </button>
      </section>

      <dialog ref={deleteRef} className={dashboard.confirm} aria-labelledby={deleteTitleId}>
        <h2 id={deleteTitleId} className={dashboard.panelTitle}>
          {LABELS.deleteTitle}?
        </h2>
        <p className={dashboard.empty}>{LABELS.deleteLead}</p>
        <div className={dashboard.formEnd}>
          <button type="button" className={styles.secondary} onClick={() => deleteRef.current?.close()}>
            {LABELS.cancel}
          </button>
          <button type="button" className={styles.danger} onClick={remove}>
            {LABELS.deleteConfirm}
          </button>
        </div>
      </dialog>
    </>
  );
}
