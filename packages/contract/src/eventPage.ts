import { z } from 'zod';
import { occurrenceListingSchema } from './listing';

/** The event page (stage 3.11); only MSW answers `GET /events/:id` for now. */

const texts = z.array(z.string().min(1)).readonly();

export const eventPageDetailsSchema = z
  .object({
    /** Photos beside the event's own image. */
    gallery: z.array(z.string()).readonly(),
    video: z.object({ title: z.string().min(1), posterUrl: z.string() }).readonly().optional(),
    /** Shown right under the description, e.g. when to come and where to leave coats. */
    arrivalNote: z.string().optional(),
    learningGoals: texts,
    curriculum: z
      .object({ area: z.string().min(1), grades: z.string().min(1), description: z.string() })
      .readonly()
      .optional(),
    /** Suited to groups with special needs: a label on the page. */
    specialNeeds: z.boolean(),
    durationMinutes: z.number().int().positive().optional(),
    maxParticipants: z.number().int().positive().optional(),
    guardians: z.string().optional(),
    reservationRequired: z.boolean(),
    contact: z
      .object({ name: z.string().min(1), role: z.string(), email: z.string(), phone: z.string() })
      .readonly()
      .optional(),
    materials: z.array(z.object({ label: z.string().min(1), url: z.string() }).readonly()).readonly(),
    practicalInfo: texts,
    accessibility: texts,
    faq: z.array(z.object({ question: z.string().min(1), answer: z.string().min(1) }).readonly()).readonly(),
  })
  .readonly();

/** How to get to the venue by public transport, as its organizer wrote it; either part may be missing. */
export const venueTransitSchema = z
  .object({
    /** Free text, e.g. "500 m od stacji PKP". */
    note: z.string().min(1).optional(),
    /** Lines stopping nearby, e.g. "6", "112", "K"; the page builds the sentence around them. */
    lines: z.array(z.string().min(1)).readonly(),
  })
  .readonly();

/** `available` after `full` or `cancelled`: places are back. */
export const occurrenceStatusSchema = z.enum(['cancelled', 'full', 'available']);

/** A change of an occurrence's availability; occurrences without one are simply available (stage 3.12). */
export const occurrenceAvailabilitySchema = z
  .object({
    occurrenceId: z.string().min(1),
    status: occurrenceStatusSchema,
    changedAt: z.iso.datetime({ offset: true }),
  })
  .readonly();

export const SIMILAR_EVENTS_LIMIT = 8;

export const eventPageResponseSchema = z.object({
  /** Every known occurrence of the event, soonest first; at least one, or the API answers 404. */
  occurrences: z.array(occurrenceListingSchema).min(1),
  details: eventPageDetailsSchema.optional(),
  /** Of the occurrences' venue; only MSW sends it for now. */
  transit: venueTransitSchema.optional(),
  /** Changed availability of upcoming occurrences; only MSW sends it for now. */
  availability: z.array(occurrenceAvailabilitySchema).readonly().optional(),
  /** The next occurrence of each similar event, best match first. */
  similar: z.array(occurrenceListingSchema).max(SIMILAR_EVENTS_LIMIT),
});

export type EventPageDetails = z.infer<typeof eventPageDetailsSchema>;
export type EventPage = z.infer<typeof eventPageResponseSchema>;
export type OccurrenceAvailability = z.infer<typeof occurrenceAvailabilitySchema>;
export type OccurrenceStatus = z.infer<typeof occurrenceStatusSchema>;
export type VenueTransit = z.infer<typeof venueTransitSchema>;
