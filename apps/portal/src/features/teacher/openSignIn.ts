'use client';

/** Opens the sign-in dialog on the green bar from anywhere on the page (the save and contact buttons). */
const OPEN = 'events.open-sign-in';

export function openSignIn() {
  window.dispatchEvent(new Event(OPEN));
}

export function onOpenSignIn(open: () => void) {
  window.addEventListener(OPEN, open);
  return () => window.removeEventListener(OPEN, open);
}
