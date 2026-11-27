import { describe, expect, it } from 'vitest';
import { SAMPLE_CURRICULUM, SAMPLE_SPECIAL_NEEDS } from './curriculum';
import { createSampleEvents } from '@events/repo';

const schoolEventIds = createSampleEvents(new Date())
  .events.filter(({ forSchools }) => forSchools)
  .map(({ id }) => id);

describe('sample curriculum', () => {
  it.each(schoolEventIds)('%s has its Powiązanie z podstawą programową', (id) => {
    expect(SAMPLE_CURRICULUM[id]?.area).toBeTruthy();
    expect(SAMPLE_CURRICULUM[id]?.grades).toBeTruthy();
  });

  it('only describes school events', () => {
    expect(Object.keys(SAMPLE_CURRICULUM).every((id) => schoolEventIds.includes(id as never))).toBe(true);
    expect([...SAMPLE_SPECIAL_NEEDS].every((id) => schoolEventIds.includes(id as never))).toBe(true);
  });

  it('marks half of the school events as suited to special needs', () => {
    expect(SAMPLE_SPECIAL_NEEDS.size).toBe(Math.ceil(schoolEventIds.length / 2));
  });
});
