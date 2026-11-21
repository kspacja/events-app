import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SchoolsTopBar } from '@/features/schoolSearch/components/SchoolsTopBar';
import { SCHOOLS_LABELS } from '@/features/schools/labels';

export const metadata: Metadata = { title: SCHOOLS_LABELS.pageTitle };

/** The teacher's account (stage 3.12): signing in and the pages behind it. */
export default function AccountLayout({ children }: { readonly children: ReactNode }) {
  return (
    <>
      <SchoolsTopBar />
      {children}
    </>
  );
}
