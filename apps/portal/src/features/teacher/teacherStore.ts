'use client';

import { useSyncExternalStore } from 'react';
import { EMPTY_DATA, signedIn, teacherDataSchema, type Clock, type TeacherAccount, type TeacherData } from './teacherData';

/** Keeps the teacher's data in this browser (stage 3.12); storage may be blocked, so every access is guarded. */
const KEY = 'events.teacher';
const CHANGED = 'events.teacher-changed';

export const browserClock: Clock = { now: () => Date.now(), id: () => crypto.randomUUID() };

let cachedText: string | null = null;
let cachedData: TeacherData = EMPTY_DATA;

export function readTeacherData(): TeacherData {
  let text: string | null = null;
  try {
    text = window.localStorage.getItem(KEY);
  } catch {
    return EMPTY_DATA;
  }
  // The same text gives the same object, so React sees no change
  if (text === cachedText) return cachedData;
  cachedText = text;
  try {
    const parsed = teacherDataSchema.safeParse(JSON.parse(text ?? 'null'));
    cachedData = parsed.success ? parsed.data : EMPTY_DATA;
  } catch {
    cachedData = EMPTY_DATA;
  }
  return cachedData;
}

export function writeTeacherData(data: TeacherData) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Not kept: the account works until the page reloads
    cachedText = null;
    cachedData = data;
  }
  window.dispatchEvent(new Event(CHANGED));
}

/** Applies a change to the stored data and returns what the change gave back besides the data. */
export function changeTeacherData<T extends { data: TeacherData }>(change: (data: TeacherData) => T): T {
  const result = change(readTeacherData());
  writeTeacherData(result.data);
  return result;
}

export function updateTeacherData(change: (data: TeacherData) => TeacherData) {
  writeTeacherData(change(readTeacherData()));
}

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

const SERVER_SNAPSHOT = undefined;

/** `undefined` on the server and in the first render (storage is unknown there). */
export function useTeacherData(): TeacherData | undefined {
  return useSyncExternalStore(subscribe, readTeacherData, () => SERVER_SNAPSHOT);
}

/** `undefined` while unknown (see `useTeacherData`), else the signed-in account or null. */
export function useTeacher(): TeacherAccount | null | undefined {
  const data = useTeacherData();
  return data === undefined ? undefined : signedIn(data);
}
