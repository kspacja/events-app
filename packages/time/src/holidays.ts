import { addDays, isDayInRange, weekdayIndex, type CalendarDay, type DateRange } from './time';

/** Easter Sunday of a year (the anonymous Gregorian algorithm). */
function easterOf(year: number): CalendarDay {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}` as CalendarDay;
}

/** Poland's statutory days off in a year, by day; Christmas Eve is one since 2025. */
export function holidaysOf(year: number): ReadonlyMap<CalendarDay, string> {
  const easter = easterOf(year);
  const fixed: [string, string][] = [
    ['01-01', 'Nowy Rok'],
    ['01-06', 'Trzech Króli'],
    ['05-01', 'Święto Pracy'],
    ['05-03', 'Święto Konstytucji 3 Maja'],
    ['08-15', 'Wniebowzięcie NMP'],
    ['11-01', 'Wszystkich Świętych'],
    ['11-11', 'Narodowe Święto Niepodległości'],
    ['12-25', 'Boże Narodzenie'],
    ['12-26', 'Drugi dzień Bożego Narodzenia'],
  ];
  if (year >= 2025) fixed.push(['12-24', 'Wigilia Bożego Narodzenia']);
  const days = new Map<CalendarDay, string>(fixed.map(([monthDay, name]) => [`${year}-${monthDay}` as CalendarDay, name]));
  days.set(easter, 'Wielkanoc');
  days.set(addDays(easter, 1), 'Poniedziałek Wielkanocny');
  days.set(addDays(easter, 49), 'Zielone Świątki');
  days.set(addDays(easter, 60), 'Boże Ciało');
  return days;
}

/** The holiday's name on that day, if any. */
export function holidayOn(day: CalendarDay): string | undefined {
  return holidaysOf(Number(day.slice(0, 4))).get(day);
}

interface SchoolBreak extends DateRange {
  readonly name: string;
}

/** School days off beyond the holidays: the national Christmas break and Wrocław's (Dolnośląskie's) winter break, from MEN's calendar. */
const SCHOOL_BREAKS: readonly SchoolBreak[] = [
  { name: 'Przerwa świąteczna', from: '2026-12-23', to: '2026-12-31' },
  { name: 'Ferie zimowe (Wrocław)', from: '2027-01-18', to: '2027-01-31' },
];

/** What a calendar day carries beyond its events: a holiday, or a day of a school break. */
export interface DayNote {
  readonly kind: 'holiday' | 'break';
  readonly label: string;
  /** The break's first day or a Monday within it, where a week row starts its label. */
  readonly startsRow: boolean;
  /** The day lies in a school break, even when a holiday names it. */
  readonly inBreak: boolean;
}

/** The day's note for a calendar: a holiday's name wins over the break it falls in. */
export function dayNoteOn(day: CalendarDay): DayNote | undefined {
  const holiday = holidayOn(day);
  const schoolBreak = SCHOOL_BREAKS.find((range) => isDayInRange(day, range));
  const inBreak = schoolBreak !== undefined;
  if (holiday) return { kind: 'holiday', label: holiday, startsRow: true, inBreak };
  if (!schoolBreak) return undefined;
  return { kind: 'break', label: schoolBreak.name, startsRow: day === schoolBreak.from || weekdayIndex(day) === 0, inBreak };
}
