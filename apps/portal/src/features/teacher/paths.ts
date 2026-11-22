export const ACCOUNT_PATH = '/konto';
/** Only for a guest who opens an account page directly; elsewhere signing in is a dialog. */
export const SIGN_IN_PATH = '/logowanie';
/** The home page: it opens the current schools month. */
export const CALENDAR_PATH = '/';
export const PROFILE_PATH = '/konto/profil';

export function conversationHref(id: string): string {
  return `/konto/wiadomosci/${id}`;
}

export function signInLinkHref(token: string): string {
  return `/logowanie/link?${new URLSearchParams({ token })}`;
}
