import Link from 'next/link';
import { TEACHER_LABELS as LABELS } from '../labels';
import type { TeacherAccount } from '../teacherData';
import { schoolAddress } from '../profile';
import styles from './Dashboard.module.css';
import account from './Account.module.css';

/** What the account holds about the teacher, with the way to change it. */
export function AboutPanel({ teacher }: { readonly teacher: TeacherAccount }) {
  const address = schoolAddress(teacher.profile);
  return (
    <section className={styles.panel} aria-labelledby="about">
      <h2 id="about" className={styles.panelTitle}>
        {LABELS.about}
      </h2>
      <dl className={styles.facts}>
        <div>
          <dt>{LABELS.name}</dt>
          <dd>{teacher.name}</dd>
        </div>
        <div>
          <dt>{LABELS.email}</dt>
          <dd>{teacher.email}</dd>
        </div>
        <div>
          <dt>{LABELS.school}</dt>
          <dd>{address ?? LABELS.notSet}</dd>
        </div>
        <div>
          <dt>{LABELS.lines}</dt>
          <dd>
            {teacher.profile.lines.length > 0 ? (
              <ul className={styles.lines}>
                {teacher.profile.lines.map((line) => (
                  <li key={line} className={styles.line}>
                    {line}
                  </li>
                ))}
              </ul>
            ) : (
              LABELS.notSet
            )}
          </dd>
        </div>
      </dl>
      <Link href="/konto/profil" className={account.secondary}>
        {LABELS.editProfile}
      </Link>
    </section>
  );
}
