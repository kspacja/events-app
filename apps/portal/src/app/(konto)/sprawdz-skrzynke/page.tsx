import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AuthCard } from '@/features/teacher/components/AuthCard';
import { CheckInbox } from '@/features/teacher/components/CheckInbox';
import { TEACHER_LABELS as LABELS } from '@/features/teacher/labels';
import { RETURN_PARAM, safeReturnTo } from '@/features/teacher/returnTo';
import { firstValue } from '@/lib/searchParams';

export const metadata: Metadata = { title: LABELS.checkInboxTitle };

export default async function CheckInboxPage({ searchParams }: PageProps<'/sprawdz-skrzynke'>) {
  const params = await searchParams;
  const email = firstValue(params.email);
  if (!email) redirect('/logowanie');
  return (
    <AuthCard title={LABELS.checkInboxTitle}>
      <CheckInbox email={email} returnTo={safeReturnTo(firstValue(params[RETURN_PARAM]))} />
    </AuthCard>
  );
}
