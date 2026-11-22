'use client';

import { useEffect, useId, useState, type KeyboardEvent } from 'react';
import { LOCALITY_QUERY_MIN_LENGTH, localitiesResponseSchema, type Locality } from '@events/contract/localities';
import { whereLabel } from '@/features/locality/labels';
import { TEACHER_LABELS as LABELS } from '../labels';
import styles from './Account.module.css';
import field from './LocalityField.module.css';

const SEARCH_DELAY_MS = 200;

type Hints = { readonly state: 'idle' } | { readonly state: 'ready'; readonly localities: readonly Locality[] } | { readonly state: 'failed' };

/** Hints a moment after typing stops; an older answer never overwrites a newer one. */
function useHints(query: string): Hints {
  const [hints, setHints] = useState<{ query: string; hints: Hints } | null>(null);
  const trimmed = query.trim();
  useEffect(() => {
    if (trimmed.length < LOCALITY_QUERY_MIN_LENGTH) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/localities?${new URLSearchParams({ q: trimmed })}`, { signal: controller.signal })
        .then(async (response) => {
          if (!response.ok) throw new Error(`status ${response.status}`);
          setHints({ query: trimmed, hints: { state: 'ready', localities: localitiesResponseSchema.parse(await response.json()).localities } });
        })
        .catch(() => {
          if (!controller.signal.aborted) setHints({ query: trimmed, hints: { state: 'failed' } });
        });
    }, SEARCH_DELAY_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed]);
  return hints?.query === trimmed ? hints.hints : { state: 'idle' };
}

export interface ChosenLocality {
  readonly id: string;
  readonly name: string;
}

/** The address's Miejscowość from the dictionary: a combobox while none is chosen, then the choice with a remove button. */
export function LocalityField({ value, onChange }: { readonly value: ChosenLocality | null; readonly onChange: (locality: ChosenLocality | null) => void }) {
  const id = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const hints = useHints(query);
  const options = hints.state === 'ready' ? hints.localities : [];
  const expanded = open && hints.state !== 'idle';

  function choose(locality: Locality) {
    onChange({ id: locality.id, name: locality.name });
    setQuery('');
    setOpen(false);
  }

  function onKeyDown(key: KeyboardEvent<HTMLInputElement>) {
    if (key.key === 'ArrowDown' && options.length > 0) {
      key.preventDefault();
      setOpen(true);
      setActive((index) => (index + 1) % options.length);
    } else if (key.key === 'ArrowUp' && options.length > 0) {
      key.preventDefault();
      setActive((index) => (index - 1 + options.length) % options.length);
    } else if (key.key === 'Enter' && expanded && options[active]) {
      key.preventDefault();
      choose(options[active]);
    } else if (key.key === 'Escape') {
      setOpen(false);
    }
  }

  if (value) {
    return (
      <div className={styles.field}>
        <span className={styles.label}>{LABELS.locality}</span>
        <p className={field.chosen}>
          <span>{value.name}</span>
          <button type="button" className={field.remove} aria-label={LABELS.removeLocality(value.name)} onClick={() => onChange(null)}>
            ×
          </button>
        </p>
      </div>
    );
  }

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {LABELS.locality}
      </label>
      <p id={`${id}-hint`} className={styles.hint}>
        {LABELS.localityHint}
      </p>
      <div className={field.box}>
        <input
          id={id}
          className={styles.input}
          role="combobox"
          aria-expanded={expanded}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={expanded && options[active] ? `${id}-${active}` : undefined}
          aria-describedby={`${id}-hint`}
          autoComplete="off"
          value={query}
          onChange={(change) => {
            setQuery(change.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => setOpen(false)}
        />
        <ul id={`${id}-list`} role="listbox" className={field.list} hidden={!expanded}>
          {hints.state === 'failed' ? <li className={field.note}>{LABELS.localityFailed}</li> : null}
          {hints.state === 'ready' && options.length === 0 ? <li className={field.note}>{LABELS.localityNone}</li> : null}
          {options.map((locality, index) => (
            <li
              key={locality.id}
              id={`${id}-${index}`}
              role="option"
              aria-selected={index === active}
              className={field.option}
              // Before the field's blur closes the list
              onMouseDown={(press) => {
                press.preventDefault();
                choose(locality);
              }}
            >
              <strong>{locality.name}</strong>
              <span className={field.where}>{whereLabel(locality)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
