import { z } from 'zod';
import { occurrenceAvailabilitySchema } from '@events/contract/event-page';
import { occurrenceListingSchema } from '@events/contract/listing';

/** `GET /api/saved?ids=…` in the portal: what the teacher's saved events look like now (stage 3.12). */
export const SAVED_IDS_LIMIT = 50;

export const savedOverviewSchema = z.object({
  events: z.array(
    z.object({
      eventId: z.string(),
      /** The next occurrence not yet started; null when every one is over. */
      next: occurrenceListingSchema.nullable(),
      /** The latest occurrence, for the title and venue of an event that is over. */
      last: occurrenceListingSchema,
      /** Changes of upcoming occurrences, each with its start. */
      availability: z.array(occurrenceAvailabilitySchema.and(z.object({ startsAt: z.string() }))).readonly(),
    }),
  ),
});

export type SavedOverview = z.infer<typeof savedOverviewSchema>;
export type SavedEventNow = SavedOverview['events'][number];
