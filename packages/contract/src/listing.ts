import { z } from 'zod';
import { isWarsawIso } from '@events/time';

// Ids end up in DOM ids and selectors, so only URL- and HTML-safe characters are allowed
const ID_FORMAT = /^[A-Za-z0-9_-]+$/;
// Slugs end up in CSS custom property names, so only lowercase words joined by hyphens
const CATEGORY_SLUG_FORMAT = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Shared id format, so every context's ids stay safe in DOM ids and URLs. */
export const brandedIdSchema = <Brand extends string>() =>
  z.string().regex(ID_FORMAT).brand<Brand>();

export const occurrenceIdSchema = brandedIdSchema<'OccurrenceId'>();
export const eventIdSchema = brandedIdSchema<'EventId'>();

export type OccurrenceId = z.infer<typeof occurrenceIdSchema>;
export type EventId = z.infer<typeof eventIdSchema>;

export const venueSchema = z
  .object({
    name: z.string(),
    address: z.string().min(1),
    city: z.string(),
    lat: z.number(),
    lng: z.number(),
  })
  .readonly();

/** What a paid price covers; absent means per person (stage 3.9). */
export const priceUnitSchema = z.enum(['person', 'group', 'hour']);

/** `to` is always present: a number, or null when there is no upper bound. */
export const priceSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('free') }).readonly(),
  z
    .object({
      kind: z.literal('paid'),
      from: z.number().nonnegative(),
      to: z.number().nonnegative().nullable(),
      currency: z.literal('PLN'),
      per: priceUnitSchema.optional(),
    })
    .refine(({ from, to }) => to === null || to >= from, { message: '"to" must not be below "from".', path: ['to'] })
    .readonly(),
]);

/** A managed list, so a new category must not break parsing. */
export const categorySchema = z
  .object({
    slug: z.string().regex(CATEGORY_SLUG_FORMAT),
    label: z.string().min(1),
  })
  .readonly();

/** Strict on purpose: canonical Warsaw ISO only (no Z, no millis, e.g. `2030-03-01T19:00:00+01:00`); adapters normalise with `toWarsawIso`. */
export const startsAtSchema = z.iso
  .datetime({ offset: true })
  .refine(isWarsawIso, { error: 'startsAt must be a Europe/Warsaw ISO string with its offset.' });

const traitValues = z.array(z.string()).readonly();

export const schoolTraitsSchema = z
  .object({
    ages: traitValues,
    subjects: traitValues,
    groupSizes: traitValues,
    kinds: traitValues,
  })
  .readonly();

/** Organizator (instytucja) of a school event; only MSW sends it for now (stage 3.10). */
export const organizerSchema = z
  .object({
    slug: z.string().regex(CATEGORY_SLUG_FORMAT),
    name: z.string().min(1),
  })
  .readonly();

export const listedEventSchema = z
  .object({
    id: eventIdSchema,
    title: z.string(),
    /** At least one; the first is the main category, which sets the card's colour and label. */
    categories: z.array(categorySchema).min(1).readonly(),
    imageUrl: z.string().optional(),
    /** Paragraphs split by a blank line; optional until the API stores it (stage 3.9). */
    description: z.string().optional(),
    /** Oznaczenie szkolne: shown only on the schools page, never in the general programme. */
    forSchools: z.boolean(),
    /** Cechy szkolne, as the schools filters' option values; only MSW sends them for now (stage 3.9). */
    school: schoolTraitsSchema.optional(),
    organizer: organizerSchema.optional(),
    /** Suited to pupils with special needs; only MSW sends it for now (analytics, ADR-0014). */
    specialNeeds: z.boolean().optional(),
  })
  .readonly();

export const occurrenceListingSchema = z
  .object({
    occurrenceId: occurrenceIdSchema,
    startsAt: startsAtSchema,
    price: priceSchema.nullable(),
    event: listedEventSchema,
    venue: venueSchema,
  })
  .readonly();

export type Venue = z.infer<typeof venueSchema>;
export type Price = z.infer<typeof priceSchema>;
export type Category = z.infer<typeof categorySchema>;
export type Organizer = z.infer<typeof organizerSchema>;
export type OccurrenceListing = z.infer<typeof occurrenceListingSchema>;

/** The Kategoria główna: the first category, which sets the card's colour and label. */
export function mainCategory(event: OccurrenceListing['event']): Category {
  return event.categories[0];
}
