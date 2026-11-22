import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { connection } from 'next/server';
import { currentEventDay } from '@events/time';
import { SchoolsTopBar } from '@/features/schoolSearch/components/SchoolsTopBar';
import { MonthShell } from '@/features/schools/components/MonthShell';
import { SCHOOLS_LABELS } from '@/features/schools/labels';

export const metadata: Metadata = { title: SCHOOLS_LABELS.pageTitle };

/** The home page's month (stage 3.13); outlives month changes, so the filters and dialogs keep their state. */
export default async function MonthLayout({ children }: { readonly children: ReactNode }) {
  await connection();
  return (
    <>
      <SchoolsTopBar />
      <MonthShell today={currentEventDay(new Date())}>{children}</MonthShell>
    </>
  );
}
