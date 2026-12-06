'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { startClarity, tagClarity } from './clarity';
import { saveConsent, useConsent } from './consent';
import { startGtag } from './gtag';
import { CONSENT_LABELS as LABELS } from './labels';
import { readTestParams } from './testParams';
import { trackPageView } from './track';
import styles from './ConsentBar.module.css';

export interface GaSettings {
  readonly measurementId: string;
  readonly dataSource: 'mocks' | 'api';
  readonly catalogVersion: string;
}

interface ConsentBarProps {
  /** Only on MSW: session recording is for test users on sample data. */
  readonly clarityProjectId: string | null;
  readonly ga: GaSettings | null;
}

/** Asks once for both tools; they load only after a yes, and GA then gets a page view for every new path. */
export function ConsentBar({ clarityProjectId, ga }: ConsentBarProps) {
  const consent = useConsent();
  const pathname = usePathname();

  // Kept from the first address, so a yes given a few pages later still knows the participant
  useEffect(() => {
    readTestParams(window.location.search);
  }, []);

  useEffect(() => {
    if (consent !== 'granted') return;
    const test = readTestParams(window.location.search);
    if (clarityProjectId) {
      startClarity(clarityProjectId);
      if (test.participant) tagClarity('test_participant', test.participant);
    }
    if (ga) {
      startGtag({
        measurementId: ga.measurementId,
        defaults: { data_source: ga.dataSource },
        userProperties: {
          catalog_version: ga.catalogVersion,
          ...(test.participant ? { test_participant: test.participant } : {}),
        },
        debug: test.debug,
        trafficType: test.internal ? 'internal' : undefined,
      });
    }
  }, [consent, clarityProjectId, ga]);

  // The id, not the settings object: a refreshed layout hands over a new object for the same page
  const measurementId = ga?.measurementId;
  useEffect(() => {
    if (consent !== 'granted' || !measurementId) return;
    trackPageView();
  }, [consent, measurementId, pathname]);

  if (consent !== 'unknown') return null;

  return (
    <aside className={styles.bar} aria-label={clarityProjectId ? LABELS.testTitle : LABELS.title}>
      <p className={styles.text}>
        <strong className={styles.title}>{clarityProjectId ? LABELS.testTitle : LABELS.title}</strong>{' '}
        {clarityProjectId ? LABELS.recording : LABELS.statistics}
      </p>
      <div className={styles.actions}>
        <button type="button" className={styles.accept} onClick={() => saveConsent('granted')}>
          {LABELS.accept}
        </button>
        <button type="button" className={styles.decline} onClick={() => saveConsent('denied')}>
          {LABELS.decline}
        </button>
      </div>
    </aside>
  );
}
