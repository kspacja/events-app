import { useSyncExternalStore } from 'react';

// The key Clarity's question used, so whoever already answered is not asked again
const CONSENT_KEY = 'events-app.session-recording';

export type Consent = 'granted' | 'denied' | 'unknown';

const listeners = new Set<() => void>();

export function readConsent(): Consent {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === 'granted' || value === 'denied' ? value : 'unknown';
  } catch {
    return 'unknown';
  }
}

export function saveConsent(consent: Exclude<Consent, 'unknown'>): void {
  try {
    localStorage.setItem(CONSENT_KEY, consent);
  } catch {
    // Private mode: the question comes back on the next visit, nothing is sent meanwhile
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The visitor's answer; 'denied' on the server, so nothing shows or loads until the browser has read it. */
export function useConsent(): Consent {
  return useSyncExternalStore(subscribe, readConsent, () => 'denied' as const);
}
