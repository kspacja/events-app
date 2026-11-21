import type { TeacherProfile } from './teacherData';

/** "ul. Szkolna 5, Wrocław", or whichever part is known; null when neither is. */
export function schoolAddress(profile: TeacherProfile): string | null {
  const parts = [profile.school?.street.trim(), profile.school?.locality?.name].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : null;
}

/** "8, 15 N3;  8" → ["8", "15", "N3"]: separated by commas or spaces, upper case, each once. */
export function parseLines(text: string): string[] {
  return [...new Set(text.split(/[\s,;]+/).map((line) => line.trim().toUpperCase()).filter(Boolean))];
}

/** The venue's lines the teacher also takes, compared without case. */
export function sharedLines(venueLines: readonly string[], teacherLines: readonly string[]): string[] {
  const mine = new Set(teacherLines.map((line) => line.toUpperCase()));
  return venueLines.filter((line) => mine.has(line.toUpperCase()));
}
