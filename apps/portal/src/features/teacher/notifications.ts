import type { OccurrenceStatus } from '@events/contract/event-page';
import type { SavedEventNow } from './savedContract';
import { unreadCount, type TeacherAccount } from './teacherData';

interface Base {
  readonly id: string;
  /** ISO moment of the change or message. */
  readonly at: string;
  readonly eventTitle: string;
  readonly read: boolean;
}

export type TeacherNotification =
  | (Base & { readonly kind: 'message'; readonly conversationId: string; readonly organizerName: string })
  | (Base & {
      readonly kind: OccurrenceStatus;
      readonly eventId: string;
      readonly occurrenceId: string;
      readonly startsAt: string;
    });

/**
 * The organizers' latest answers and availability changes of saved events' upcoming occurrences, newest first.
 * An answer is read once its conversation is; a change once the teacher has seen it.
 */
export function notificationsOf(account: TeacherAccount, saved: readonly SavedEventNow[]): TeacherNotification[] {
  const seen = new Set(account.readNotifications);
  const messages = account.conversations.flatMap((conversation) => {
    const answer = conversation.messages.findLast(({ from }) => from === 'organizer');
    if (!answer) return [];
    const id = `message:${conversation.id}:${answer.id}`;
    return [
      {
        kind: 'message' as const,
        id,
        at: answer.sentAt,
        eventTitle: conversation.listing.event.title,
        conversationId: conversation.id,
        organizerName: conversation.organizer.name,
        read: seen.has(id) || unreadCount(conversation) === 0,
      },
    ];
  });
  const savedIds = new Set(account.saved.map(({ eventId }) => eventId));
  const changes = saved
    .filter(({ eventId }) => savedIds.has(eventId))
    .flatMap(({ eventId, last, availability, next }) =>
      availability.map(({ occurrenceId, status, changedAt, startsAt }) => {
        const id = `availability:${occurrenceId}:${status}:${changedAt}`;
        return {
          kind: status,
          id,
          at: changedAt,
          eventTitle: (next ?? last).event.title,
          eventId,
          occurrenceId,
          startsAt,
          read: seen.has(id),
        };
      }),
    );
  return [...messages, ...changes].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}
