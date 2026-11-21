/** Where to go back after signing in: `?powrot=/wydarzenie/…`. */
export const RETURN_PARAM = 'powrot';
export const ACCOUNT_PATH = '/konto';

/** Only a path on this site, so a link cannot send the teacher elsewhere after signing in. */
export function safeReturnTo(value: string | undefined | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return ACCOUNT_PATH;
  return value;
}

export function withReturn(path: string, returnTo: string | null | undefined): string {
  if (!returnTo || returnTo === ACCOUNT_PATH) return path;
  return `${path}?${new URLSearchParams({ [RETURN_PARAM]: returnTo })}`;
}
