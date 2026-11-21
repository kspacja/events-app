/** Where to go back after signing in: `?powrot=/wydarzenie/…`. */
export const RETURN_PARAM = 'powrot';
export const ACCOUNT_PATH = '/konto';

const AUTH_PATHS = ['/logowanie', '/rejestracja', '/sprawdz-skrzynke'];

/** Only a path on this site, and not a sign-in page itself, so a link cannot send the teacher elsewhere after signing in. */
export function safeReturnTo(value: string | undefined | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return ACCOUNT_PATH;
  const path = value.split(/[?#]/)[0];
  if (AUTH_PATHS.some((auth) => path === auth || path.startsWith(`${auth}/`))) return ACCOUNT_PATH;
  return value;
}

export function withReturn(path: string, returnTo: string | null | undefined): string {
  const target = safeReturnTo(returnTo);
  if (target === ACCOUNT_PATH) return path;
  return `${path}?${new URLSearchParams({ [RETURN_PARAM]: target })}`;
}
