import { z } from 'zod';
import { occurrenceListingSchema, type OccurrenceListing } from '@events/contract/listing';

/**
 * The teacher's account on MSW (stage 3.12): everything lives in this browser's storage.
 * Pure changes on the stored value; `teacherStore` keeps it. Later the events API takes over.
 */

export const SIGN_IN_LINK_TTL_MINUTES = 15;
const SIGN_IN_LINK_TTL_MS = SIGN_IN_LINK_TTL_MINUTES * 60 * 1000;

const localitySchema = z.object({ id: z.string(), name: z.string() }).readonly();

const profileSchema = z
  .object({
    /** Only to place the teacher on the calendar and start Google Maps directions. */
    address: z.object({ street: z.string(), locality: localitySchema.nullable() }).readonly().nullable(),
    /** Trams and buses the teacher can take, e.g. "8", "N3". */
    lines: z.array(z.string()).readonly(),
  })
  .readonly();

const savedEventSchema = z.object({ eventId: z.string(), title: z.string(), savedAt: z.string() }).readonly();

const messageSchema = z
  .object({
    id: z.string(),
    from: z.enum(['teacher', 'organizer']),
    text: z.string(),
    sentAt: z.string(),
    /** The start of another occurrence the conversation moved to with this message. */
    termStartsAt: z.string().optional(),
  })
  .readonly();

const conversationSchema = z
  .object({
    id: z.string(),
    /** The occurrence as it was when the first message went (prototype; on the server, its id). */
    listing: occurrenceListingSchema,
    organizer: z.object({ slug: z.string().nullable(), name: z.string() }).readonly(),
    messages: z.array(messageSchema).readonly(),
    /** The teacher has seen every message sent up to this moment. */
    readAt: z.string(),
  })
  .readonly();

const accountSchema = z
  .object({
    email: z.string(),
    name: z.string(),
    createdAt: z.string(),
    profile: profileSchema,
    saved: z.array(savedEventSchema).readonly(),
    conversations: z.array(conversationSchema).readonly(),
    /** Ids of notifications the teacher has seen. */
    readNotifications: z.array(z.string()).readonly(),
  })
  .readonly();

export const teacherDataSchema = z
  .object({
    accounts: z.record(z.string(), accountSchema).readonly(),
    /** The signed-in account's e-mail. */
    session: z.string().nullable(),
    /** Sign-in links "sent" by e-mail: token → account. */
    links: z.record(z.string(), z.object({ email: z.string(), expiresAt: z.number() }).readonly()).readonly(),
  })
  .readonly();

export type TeacherData = z.infer<typeof teacherDataSchema>;
export type TeacherAccount = z.infer<typeof accountSchema>;
export type TeacherProfile = z.infer<typeof profileSchema>;
export type Conversation = z.infer<typeof conversationSchema>;

export const EMPTY_DATA: TeacherData = { accounts: {}, session: null, links: {} };

/** What a moment and a random id come from; tests pass fixed ones. */
export interface Clock {
  readonly now: () => number;
  readonly id: () => string;
}

export const normalEmail = (email: string) => email.trim().toLowerCase();

export function signedIn(data: TeacherData): TeacherAccount | null {
  return data.session ? (data.accounts[data.session] ?? null) : null;
}

/** A sign-in link for an existing account; for an unknown e-mail none, but the screen says the same. */
export function requestSignIn(data: TeacherData, email: string, clock: Clock): { data: TeacherData; token: string | null } {
  const key = normalEmail(email);
  if (!data.accounts[key]) return { data, token: null };
  const token = clock.id();
  const live = Object.fromEntries(Object.entries(data.links).filter(([, link]) => link.expiresAt > clock.now()));
  return { data: { ...data, links: { ...live, [token]: { email: key, expiresAt: clock.now() + SIGN_IN_LINK_TTL_MS } } }, token };
}

/** Creates the account unless it exists (the screen does not tell which), then sends a sign-in link. */
export function register(data: TeacherData, input: { name: string; email: string }, clock: Clock) {
  const key = normalEmail(input.email);
  if (data.accounts[key]) return requestSignIn(data, key, clock);
  const account: TeacherAccount = {
    email: key,
    name: input.name.trim(),
    createdAt: new Date(clock.now()).toISOString(),
    profile: { address: null, lines: [] },
    saved: [],
    conversations: [],
    readNotifications: [],
  };
  return requestSignIn({ ...data, accounts: { ...data.accounts, [key]: account } }, key, clock);
}

/** Signs in with a link once; an unknown or expired link signs no one in. */
export function consumeSignInLink(data: TeacherData, token: string, clock: Clock): { data: TeacherData; account: TeacherAccount | null } {
  const link = data.links[token];
  const links = Object.fromEntries(Object.entries(data.links).filter(([key]) => key !== token));
  const account = link && link.expiresAt > clock.now() ? (data.accounts[link.email] ?? null) : null;
  return { data: { ...data, links, session: account ? account.email : data.session }, account };
}

export function signOut(data: TeacherData): TeacherData {
  return { ...data, session: null };
}

function updateAccount(data: TeacherData, change: (account: TeacherAccount) => TeacherAccount): TeacherData {
  const account = signedIn(data);
  if (!account) return data;
  return { ...data, accounts: { ...data.accounts, [account.email]: change(account) } };
}

/** Removes the account with all it holds, and its sign-in links. */
export function deleteAccount(data: TeacherData): TeacherData {
  const account = signedIn(data);
  if (!account) return data;
  const accounts = Object.fromEntries(Object.entries(data.accounts).filter(([email]) => email !== account.email));
  const links = Object.fromEntries(Object.entries(data.links).filter(([, link]) => link.email !== account.email));
  return { accounts, links, session: null };
}

export function updateProfile(data: TeacherData, input: { name: string; profile: TeacherProfile }): TeacherData {
  return updateAccount(data, (account) => ({ ...account, name: input.name.trim(), profile: input.profile }));
}

export function isSaved(account: TeacherAccount | null, eventId: string): boolean {
  return account?.saved.some((saved) => saved.eventId === eventId) ?? false;
}

export function toggleSaved(data: TeacherData, event: { eventId: string; title: string }, clock: Clock): TeacherData {
  return updateAccount(data, (account) => ({
    ...account,
    saved: isSaved(account, event.eventId)
      ? account.saved.filter((saved) => saved.eventId !== event.eventId)
      : [{ ...event, savedAt: new Date(clock.now()).toISOString() }, ...account.saved],
  }));
}

/** Prototype: the organizer's automatic answer, until the Studio lets organizers write back. */
function sampleReply(conversation: Pick<Conversation, 'listing' | 'organizer'>): string {
  return `Dzień dobry, dziękujemy za wiadomość w sprawie „${conversation.listing.event.title}”. Odpowiemy najpóźniej w ciągu dwóch dni roboczych.\n\n${conversation.organizer.name}`;
}

/** Adds the teacher's message and the organizer's automatic answer; a message about another occurrence moves the conversation to it. */
function withMessage(conversation: Conversation, text: string, clock: Clock, listing?: OccurrenceListing): Conversation {
  const now = clock.now();
  const moved = listing && listing.occurrenceId !== conversation.listing.occurrenceId ? listing : undefined;
  const mine = {
    id: clock.id(),
    from: 'teacher' as const,
    text: text.trim(),
    sentAt: new Date(now).toISOString(),
    ...(moved ? { termStartsAt: moved.startsAt } : {}),
  };
  const reply = { id: clock.id(), from: 'organizer' as const, text: sampleReply(conversation), sentAt: new Date(now + 1000).toISOString() };
  return { ...conversation, listing: moved ?? conversation.listing, messages: [...conversation.messages, mine, reply], readAt: mine.sentAt };
}

type ConversationStart = Pick<Conversation, 'listing' | 'organizer'>;

export function conversationAbout(account: TeacherAccount | null, eventId: string): Conversation | undefined {
  return account?.conversations.find(({ listing }) => listing.event.id === eventId);
}

/** A new conversation about the event, with the first message; returns its id. */
export function startConversation(data: TeacherData, start: ConversationStart, text: string, clock: Clock) {
  const id = clock.id();
  const conversation = withMessage({ ...start, id, messages: [], readAt: new Date(clock.now()).toISOString() }, text, clock);
  return { data: updateAccount(data, (account) => ({ ...account, conversations: [conversation, ...account.conversations] })), id };
}

/** A reply, or (with `listing`) another question from the event's contact form, maybe about another occurrence. */
export function sendMessage(data: TeacherData, conversationId: string, text: string, clock: Clock, listing?: OccurrenceListing): TeacherData {
  return updateAccount(data, (account) => ({
    ...account,
    // The conversation with the newest message goes first
    conversations: [
      ...account.conversations.filter(({ id }) => id === conversationId).map((conversation) => withMessage(conversation, text, clock, listing)),
      ...account.conversations.filter(({ id }) => id !== conversationId),
    ],
  }));
}

export function markConversationRead(data: TeacherData, conversationId: string, clock: Clock): TeacherData {
  const account = signedIn(data);
  const conversation = account?.conversations.find(({ id }) => id === conversationId);
  if (!conversation || unreadCount(conversation) === 0) return data;
  return updateAccount(data, (current) => ({
    ...current,
    conversations: current.conversations.map((item) =>
      item.id === conversationId ? { ...item, readAt: new Date(Math.max(clock.now(), ...item.messages.map(({ sentAt }) => Date.parse(sentAt)))).toISOString() } : item,
    ),
  }));
}

export function markNotificationsRead(data: TeacherData, ids: readonly string[]): TeacherData {
  return updateAccount(data, (account) => ({ ...account, readNotifications: [...new Set([...account.readNotifications, ...ids])] }));
}

/** Organizer messages sent after the teacher last read the conversation. */
export function unreadCount(conversation: Conversation): number {
  const readAt = Date.parse(conversation.readAt);
  return conversation.messages.filter(({ from, sentAt }) => from === 'organizer' && Date.parse(sentAt) > readAt).length;
}
