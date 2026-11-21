import type { InputHTMLAttributes } from 'react';
import styles from './Account.module.css';

interface FieldProps extends Pick<InputHTMLAttributes<HTMLInputElement>, 'type' | 'autoComplete' | 'defaultValue' | 'placeholder'> {
  readonly name: string;
  readonly label: string;
  readonly hint?: string;
  readonly error?: string;
}

/** A labelled text field with its hint and error read out with it. */
export function Field({ name, label, hint, error, type = 'text', ...input }: FieldProps) {
  const described = [hint ? `${name}-hint` : null, error ? `${name}-error` : null].filter(Boolean).join(' ');
  return (
    <div className={styles.field}>
      <label htmlFor={name} className={styles.label}>
        {label}
      </label>
      {hint ? (
        <p id={`${name}-hint`} className={styles.hint}>
          {hint}
        </p>
      ) : null}
      <input
        id={name}
        name={name}
        type={type}
        className={styles.input}
        aria-invalid={error ? true : undefined}
        aria-describedby={described || undefined}
        {...input}
      />
      {error ? (
        <p id={`${name}-error`} className={styles.error}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
