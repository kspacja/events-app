import type { Metadata } from 'next';
import { AuthCard } from '@/features/teacher/components/AuthCard';
import { SignInForm } from '@/features/teacher/components/SignInForm';
import { TEACHER_LABELS as LABELS } from '@/features/teacher/labels';
import { RETURN_PARAM, safeReturnTo } from '@/features/teacher/returnTo';
import { firstValue } from '@/lib/searchParams';

export const metadata: Metadata = { title: LABELS.signInTitle };

export default async function SignInPage({ searchParams }: PageProps<'/logowanie'>) {
  const params = await searchParams;
  return (
    <AuthCard title={LABELS.signInTitle} lead={LABELS.signInLead}>
      <SignInForm returnTo={safeReturnTo(firstValue(params[RETURN_PARAM]))} email={firstValue(params.email)} />
    </AuthCard>
  );
}
