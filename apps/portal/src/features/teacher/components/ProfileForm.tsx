'use client';

import { useId, useRef, useState, type FormEvent } from 'react';
import { fieldErrors, registrationFormSchema, type FieldErrors } from '../forms';
import { TEACHER_LABELS as LABELS } from '../labels';
import { placeCalendarAtAddress } from '../calendarPlace';
import { parseLines } from '../profile';
import { deleteAccount, signedIn, updateProfile, type TeacherAccount } from '../teacherData';
import { readTeacherData, updateTeacherData } from '../teacherStore';
import { Field } from './Field';
import { LocalityField, type ChosenLocality } from './LocalityField';
import styles from './Account.module.css';
import dashboard from './Dashboard.module.css';
import { track } from '@/features/analytics/track';

const nameSchema = registrationFormSchema.pick({ name: true });

function SavedNote({ shown }: { readonly shown: boolean }) {
  return (
    <p role="status" className={dashboard.savedNote}>
      {shown ? LABELS.savedProfile : ''}
    </p>
  );
}

/** The account's name and e-mail; the e-mail cannot change. */
function AccountData({ teacher }: { readonly teacher: TeacherAccount }) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saved, setSaved] = useState(false);

  function submit(submitted: FormEvent<HTMLFormElement>) {
    submitted.preventDefault();
    const parsed = nameSchema.safeParse({ name: new FormData(submitted.currentTarget).get('name') });
    setSaved(parsed.success);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    track('profile_save', { fields_changed: parsed.data.name.trim() !== teacher.name ? 'name' : 'brak' });
    updateTeacherData((data) => updateProfile(data, { name: parsed.data.name, profile: teacher.profile }));
  }

  return (
    <form className={`${dashboard.panel} ${styles.form}`} onSubmit={submit} noValidate aria-labelledby="account-data">
      <h2 id="account-data" className={dashboard.panelTitle}>
        {LABELS.accountData}
      </h2>
      <Field name="name" label={LABELS.name} hint={LABELS.nameHint} autoComplete="organization" defaultValue={teacher.name} error={errors.name} />
      <div className={styles.field}>
        <span className={styles.label}>{LABELS.email}</span>
        <p className={styles.lead}>{teacher.email}</p>
        <p className={styles.hint}>{LABELS.emailNote}</p>
      </div>
      <div className={dashboard.formEnd}>
        <SavedNote shown={saved} />
        <button type="submit" className={styles.primary}>
          {LABELS.saveProfile}
        </button>
      </div>
    </form>
  );
}

/** The optional address and lines; saving also places the calendar at the address's Miejscowość. */
function Place({ teacher }: { readonly teacher: TeacherAccount }) {
  const [saved, setSaved] = useState(false);
  const [locality, setLocality] = useState<ChosenLocality | null>(teacher.profile.address?.locality ?? null);

  function submit(submitted: FormEvent<HTMLFormElement>) {
    submitted.preventDefault();
    const form = new FormData(submitted.currentTarget);
    const street = String(form.get('street') ?? '').trim();
    const address = street || locality ? { street, locality } : null;
    const lines = parseLines(String(form.get('lines') ?? ''));
    const changed = [
      ...(JSON.stringify(address) !== JSON.stringify(teacher.profile.address) ? ['address'] : []),
      ...(JSON.stringify(lines) !== JSON.stringify(teacher.profile.lines) ? ['lines'] : []),
    ];
    track('profile_save', { fields_changed: changed.join(',') || 'brak' });
    updateTeacherData((data) => updateProfile(data, { name: teacher.name, profile: { address, lines } }));
    const account = signedIn(readTeacherData());
    if (account) placeCalendarAtAddress(account);
    setSaved(true);
  }

  return (
    <form className={`${dashboard.panel} ${styles.form}`} onSubmit={submit} noValidate aria-labelledby="place">
      <h2 id="place" className={dashboard.panelTitle}>
        {LABELS.optional}
      </h2>
      <p className={styles.hint}>{LABELS.optionalHint}</p>
      <Field name="street" label={LABELS.street} autoComplete="street-address" defaultValue={teacher.profile.address?.street} />
      <LocalityField value={locality} onChange={setLocality} />
      <Field name="lines" label={LABELS.linesField} hint={LABELS.linesHint} defaultValue={teacher.profile.lines.join(', ')} />
      <div className={dashboard.formEnd}>
        <SavedNote shown={saved} />
        <button type="submit" className={styles.primary}>
          {LABELS.saveProfile}
        </button>
      </div>
    </form>
  );
}

/** Deleting the account, behind a confirmation; the gate then leads back to the calendar. */
function DeleteAccount() {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  return (
    <>
      <section className={dashboard.panel} aria-labelledby="delete">
        <h2 id="delete" className={dashboard.panelTitle}>
          {LABELS.deleteTitle}
        </h2>
        <p className={dashboard.empty}>{LABELS.deleteLead}</p>
        <button type="button" className={`${styles.danger} ${dashboard.start}`} onClick={() => ref.current?.showModal()}>
          {LABELS.deleteTitle}
        </button>
      </section>
      <dialog ref={ref} className={dashboard.confirm} aria-labelledby={titleId}>
        <h2 id={titleId} className={dashboard.panelTitle}>
          {LABELS.deleteTitle}?
        </h2>
        <p className={dashboard.empty}>{LABELS.deleteLead}</p>
        <div className={dashboard.formEnd}>
          <button type="button" className={styles.secondary} onClick={() => ref.current?.close()}>
            {LABELS.cancel}
          </button>
          <button type="button" className={styles.danger} onClick={() => {
            track('account_delete', {});
            updateTeacherData(deleteAccount);
          }}>
            {LABELS.deleteConfirm}
          </button>
        </div>
      </dialog>
    </>
  );
}

/** Three cards: the account's data, the optional address and lines, and deleting the account (stage 3.12). */
export function ProfileForm({ teacher }: { readonly teacher: TeacherAccount }) {
  return (
    <div className={dashboard.stack}>
      <AccountData teacher={teacher} />
      <Place teacher={teacher} />
      <DeleteAccount />
    </div>
  );
}
