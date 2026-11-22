import { describe, expect, it } from 'vitest';
import { occurrenceListingSchema } from '@events/contract/listing';
import {
  consumeSignInLink,
  deleteAccount,
  EMPTY_DATA,
  markConversationRead,
  register,
  requestSignIn,
  sendMessage,
  signedIn,
  signOut,
  startConversation,
  toggleSaved,
  unreadCount,
  type Clock,
  type TeacherData,
} from './teacherData';

function testClock(start = Date.parse('2030-01-01T10:00:00Z')): Clock & { advance: (ms: number) => void } {
  let now = start;
  let next = 0;
  return { now: () => now, id: () => `id-${++next}`, advance: (ms) => (now += ms) };
}

function signedInAs(email: string, clock: Clock): TeacherData {
  const { data, token } = register(EMPTY_DATA, { name: 'Anna Nowak', email }, clock);
  return consumeSignInLink(data, token ?? '', clock).data;
}

function listingOf(eventId: string, occurrence = 1, startsAt = '2030-01-07T10:00:00+01:00') {
  return occurrenceListingSchema.parse({
    occurrenceId: `${eventId}-${occurrence}`,
    startsAt,
    price: null,
    event: { id: eventId, title: 'Koncert', categories: [{ slug: 'music', label: 'Muzyka' }], forSchools: true },
    venue: { name: 'Sala', address: 'ul. Testowa 1', city: 'Wrocław', lat: 51, lng: 17 },
  });
}

const EVENT = { listing: listingOf('concert'), organizer: { slug: 'filharmonia', name: 'Filharmonia' } };

describe('signing in with an e-mail link', () => {
  it('registers, then signs in once with the link', () => {
    const clock = testClock();
    const { data, token } = register(EMPTY_DATA, { name: ' Anna Nowak ', email: 'Anna@Szkola.pl' }, clock);
    expect(signedIn(data)).toBeNull();

    const used = consumeSignInLink(data, token ?? '', clock);
    expect(used.account).toMatchObject({ email: 'anna@szkola.pl', name: 'Anna Nowak' });
    expect(signedIn(used.data)?.email).toBe('anna@szkola.pl');
    expect(consumeSignInLink(signOut(used.data), token ?? '', clock).account).toBeNull();
  });

  it('keeps an existing account when someone registers its e-mail again', () => {
    const clock = testClock();
    const first = register(EMPTY_DATA, { name: 'Anna', email: 'anna@szkola.pl' }, clock).data;
    const again = register(first, { name: 'Ktoś inny', email: 'anna@szkola.pl' }, clock);
    expect(again.data.accounts['anna@szkola.pl'].name).toBe('Anna');
    expect(again.token).not.toBeNull();
  });

  it('sends no link for an unknown e-mail and refuses an expired one', () => {
    const clock = testClock();
    expect(requestSignIn(EMPTY_DATA, 'nikt@szkola.pl', clock).token).toBeNull();

    const { data, token } = register(EMPTY_DATA, { name: 'Anna', email: 'anna@szkola.pl' }, clock);
    clock.advance(16 * 60 * 1000);
    expect(consumeSignInLink(data, token ?? '', clock).account).toBeNull();
  });
});

describe('saved events', () => {
  it('saves an event and unsaves it on the second toggle', () => {
    const clock = testClock();
    const saved = toggleSaved(signedInAs('anna@szkola.pl', clock), { eventId: 'concert', title: 'Koncert' }, clock);
    expect(signedIn(saved)?.saved.map(({ eventId }) => eventId)).toEqual(['concert']);
    expect(signedIn(toggleSaved(saved, { eventId: 'concert', title: 'Koncert' }, clock))?.saved).toEqual([]);
  });
});

describe('conversations', () => {
  it('starts a conversation; the organizer answers and the answer is unread until opened', () => {
    const clock = testClock();
    const { data, id } = startConversation(signedInAs('anna@szkola.pl', clock), EVENT, ' Czy są wolne miejsca? ', clock);
    const conversation = signedIn(data)?.conversations[0];
    expect(conversation?.id).toBe(id);
    expect(conversation?.messages.map(({ from, text }) => [from, text.slice(0, 13)])).toEqual([
      ['teacher', 'Czy są wolne '],
      ['organizer', 'Dzień dobry, '],
    ]);
    expect(unreadCount(conversation!)).toBe(1);

    const read = markConversationRead(data, id, clock);
    expect(unreadCount(signedIn(read)!.conversations[0])).toBe(0);
  });

  it('moves the conversation with a new message to the top', () => {
    const clock = testClock();
    const first = startConversation(signedInAs('anna@szkola.pl', clock), EVENT, 'Pierwsza', clock);
    const second = startConversation(first.data, { ...EVENT, listing: listingOf('farm') }, 'Druga', clock);
    const replied = sendMessage(second.data, first.id, 'Jeszcze pytanie', clock);
    expect(signedIn(replied)?.conversations.map(({ id }) => id)).toEqual([first.id, second.id]);
  });
});

describe('deleting the account', () => {
  it('removes the account and signs out, leaving other accounts', () => {
    const clock = testClock();
    const other = register(EMPTY_DATA, { name: 'Ola', email: 'ola@szkola.pl' }, clock).data;
    const { data, token } = register(other, { name: 'Anna', email: 'anna@szkola.pl' }, clock);
    const deleted = deleteAccount(consumeSignInLink(data, token ?? '', clock).data);
    expect(Object.keys(deleted.accounts)).toEqual(['ola@szkola.pl']);
    expect(deleted.session).toBeNull();
    expect(Object.values(deleted.links).some(({ email }) => email === 'anna@szkola.pl')).toBe(false);
  });
});

describe('another question from the contact form', () => {
  it('moves the conversation to the asked occurrence and marks the message with it', () => {
    const clock = testClock();
    const first = startConversation(signedInAs('anna@szkola.pl', clock), EVENT, 'Pierwsza', clock);
    const later = listingOf('concert', 2, '2030-01-14T10:00:00+01:00');
    const conversation = signedIn(sendMessage(first.data, first.id, 'A ten termin?', clock, later))!.conversations[0];
    expect(conversation.listing.occurrenceId).toBe('concert-2');
    expect(conversation.messages.map(({ termStartsAt }) => termStartsAt)).toEqual([undefined, undefined, later.startsAt, undefined]);

    const same = signedIn(sendMessage(first.data, first.id, 'Jeszcze raz', clock, listingOf('concert')))!.conversations[0];
    expect(same.messages.at(-2)?.termStartsAt).toBeUndefined();
  });
});
