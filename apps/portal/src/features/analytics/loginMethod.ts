import type { SiteEvents } from './events';

type LoginMethod = SiteEvents['login']['method'];

let pending: LoginMethod = 'email_link';

/** The demo button opens the same sign-in page as the e-mail; this tells `login` which one it was. */
export function markDemoLogin(): void {
  pending = 'demo';
}

export function takeLoginMethod(): LoginMethod {
  const method = pending;
  pending = 'email_link';
  return method;
}
