import type { Metadata } from 'next';
import { AuthCard } from '@/features/teacher/components/AuthCard';
import { SignInLink } from '@/features/teacher/components/SignInLink';
import { TEACHER_LABELS as LABELS } from '@/features/teacher/labels';
import { RETURN_PARAM, safeReturnTo } from '@/features/teacher/returnTo';
import { firstValue } from '@/lib/searchParams';

export const metadata: Metadata = { title: LABELS.signInTitle };

export default async function SignInLinkPage({ searchParams }: PageProps<'/logowanie/link'>) {
  const params = await searchParams;
  return (
    <AuthCard>
      <SignInLink token={firstValue(params.token) ?? ''} returnTo={safeReturnTo(firstValue(params[RETURN_PARAM]))} />
    </AuthCard>
  );
}
