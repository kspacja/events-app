import { describe, expect, it } from 'vitest';
import { occurrenceListingSchema } from '@events/contract/listing';
import { notificationsOf } from './notifications';
import type { SavedEventNow } from './savedContract';
import { consumeSignInLink, EMPTY_DATA, markNotificationsRead, register, signedIn, startConversation, toggleSaved, type Clock } from './teacherData';

const clock: Clock = (() => {
  let next = 0;
  return { now: () => Date.parse('2030-01-01T10:00:00Z'), id: () => `id-${++next}` };
})();

const CONCERT = occurrenceListingSchema.parse({
  occurrenceId: 'concert-1',
  startsAt: '2030-01-07T10:00:00+01:00',
  price: null,
  event: { id: 'concert', title: 'Koncert', categories: [{ slug: 'music', label: 'Muzyka' }], forSchools: true },
  venue: { name: 'Sala', address: 'ul. Testowa 1', city: 'Wrocław', lat: 51, lng: 17 },
});

function savedNow(eventId: string): SavedEventNow {
  return {
    eventId,
    next: CONCERT,
    last: CONCERT,
    availability: [{ occurrenceId: 'concert-1', status: 'cancelled', changedAt: '2030-01-01T08:00:00Z', startsAt: CONCERT.startsAt }],
  };
}

function account() {
  const { data, token } = register(EMPTY_DATA, { name: 'Anna', email: 'anna@szkola.pl' }, clock);
  const signed = consumeSignInLink(data, token ?? '', clock).data;
  const saved = toggleSaved(signed, { eventId: 'concert', title: 'Koncert' }, clock);
  return startConversation(
    saved,
    { eventId: 'concert', eventTitle: 'Koncert', occurrenceId: 'concert-1', startsAt: CONCERT.startsAt, organizer: { slug: null, name: 'Filharmonia' } },
    'Pytanie',
    clock,
  ).data;
}

describe('notificationsOf', () => {
  it('lists the organizer answer and the availability change of a saved event, newest first, unread', () => {
    const notifications = notificationsOf(signedIn(account())!, [savedNow('concert')]);
    expect(notifications.map(({ kind, read }) => [kind, read])).toEqual([
      ['message', false],
      ['cancelled', false],
    ]);
  });

  it('leaves out changes of events no longer saved and remembers what was read', () => {
    const data = account();
    const change = notificationsOf(signedIn(data)!, [savedNow('concert')]).find(({ kind }) => kind === 'cancelled')!;
    expect(notificationsOf(signedIn(markNotificationsRead(data, [change.id]))!, [savedNow('concert')]).find(({ id }) => id === change.id)?.read).toBe(true);

    const unsaved = toggleSaved(data, { eventId: 'concert', title: 'Koncert' }, clock);
    expect(notificationsOf(signedIn(unsaved)!, [savedNow('concert')]).map(({ kind }) => kind)).toEqual(['message']);
  });
});
