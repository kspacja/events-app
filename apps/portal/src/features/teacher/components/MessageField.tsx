import { MESSAGE_MAX_LENGTH } from '../forms';
import styles from './Account.module.css';

interface MessageFieldProps {
  readonly id: string;
  readonly label: string;
  readonly hint: string;
  readonly error?: string;
}

/** The message box of the contact form and of a reply, with its hint or error read out with it. */
export function MessageField({ id, label, hint, error }: MessageFieldProps) {
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <textarea
        id={id}
        name="text"
        className={styles.input}
        maxLength={MESSAGE_MAX_LENGTH}
        aria-invalid={error ? true : undefined}
        aria-describedby={`${id}-note`}
      />
      <p id={`${id}-note`} className={error ? styles.error : styles.hint}>
        {error ?? hint}
      </p>
    </div>
  );
}
