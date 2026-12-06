import type { EventSource } from './events';

const KEY = 'events-app.analytics-journeys';

interface Journey {
  readonly id: string;
  readonly step: number;
  readonly entry: EventSource;
}

export interface JourneyParams {
  readonly journey_id: string;
  readonly journey_step: number;
  readonly entry_point: EventSource;
}

// Survives reloads within the tab, so a journey from the month to the event page stays one
const memory = new Map<string, Journey>();

function load(): Record<string, Journey> {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Record<string, Journey>;
  } catch {
    return Object.fromEntries(memory);
  }
}

function save(journeys: Record<string, Journey>): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(journeys));
  } catch {
    Object.entries(journeys).forEach(([eventId, journey]) => memory.set(eventId, journey));
  }
}

function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}

let handedOff: string | null = null;

/** A click that opens the event page in this tab: the page carries the journey on. */
export function handOffJourney(eventId: string): void {
  handedOff = eventId;
}

export function takeHandOff(eventId: string): boolean {
  const taken = handedOff === eventId;
  handedOff = null;
  return taken;
}

/** The next step of the visitor's journey around one event; the first touch in the tab, or a restart, starts it at `source`. */
export function nextJourneyStep(eventId: string, source: EventSource, restart = false): JourneyParams {
  const journeys = load();
  const before = restart ? undefined : journeys[eventId];
  const journey: Journey = before ? { ...before, step: before.step + 1 } : { id: newId(), step: 1, entry: source };
  save({ ...journeys, [eventId]: journey });
  return { journey_id: journey.id, journey_step: journey.step, entry_point: journey.entry };
}
