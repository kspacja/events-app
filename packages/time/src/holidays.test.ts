import { describe, expect, it } from 'vitest';
import { dayNoteOn, holidayOn } from './holidays';

describe('holidayOn', () => {
  it.each([
    ['2026-04-05', 'Wielkanoc'],
    ['2026-04-06', 'Poniedziałek Wielkanocny'],
    ['2026-06-04', 'Boże Ciało'],
    ['2026-11-11', 'Narodowe Święto Niepodległości'],
    ['2026-12-24', 'Wigilia Bożego Narodzenia'],
  ])('knows %s as %s', (day, name) => {
    expect(holidayOn(day as never)).toBe(name);
  });

  it('leaves ordinary days alone', () => {
    expect(holidayOn('2026-11-18' as never)).toBeUndefined();
  });
});

describe('dayNoteOn', () => {
  it('names a holiday', () => {
    expect(dayNoteOn('2027-01-06')).toEqual({ kind: 'holiday', label: 'Trzech Króli', startsRow: true, inBreak: false });
  });

  it('lets a holiday inside the Christmas break keep its name, still in the break', () => {
    expect(dayNoteOn('2026-12-25')).toMatchObject({ kind: 'holiday', label: 'Boże Narodzenie', inBreak: true });
  });

  it("marks Wrocław's winter break from its first day to its last", () => {
    expect(dayNoteOn('2027-01-17')).toBeUndefined();
    expect(dayNoteOn('2027-01-18')).toEqual({ kind: 'break', label: 'Ferie zimowe (Wrocław)', startsRow: true, inBreak: true });
    expect(dayNoteOn('2027-01-20')).toMatchObject({ kind: 'break', startsRow: false });
    expect(dayNoteOn('2027-01-25')).toMatchObject({ kind: 'break', startsRow: true });
    expect(dayNoteOn('2027-01-31')).toMatchObject({ kind: 'break' });
    expect(dayNoteOn('2027-02-01')).toBeUndefined();
  });

  it('starts the Christmas break label on its first day', () => {
    expect(dayNoteOn('2026-12-23')).toEqual({ kind: 'break', label: 'Przerwa świąteczna', startsRow: true, inBreak: true });
  });
});
