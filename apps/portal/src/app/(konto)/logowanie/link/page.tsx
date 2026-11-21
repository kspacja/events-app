import type { Metadata } from 'next';
import { AuthCard } from '@/features/teacher/components/AuthCard';
import { SignInLink } from '@/features/teacher/components/SignInLink';
import { TEACHER_LABELS as LABELS } from '@/features/teacher/labels';
import { firstValue } from '@/lib/searchParams';

export const metadata: Metadata = { title: LABELS.signInTitle };

export default async function SignInLinkPage({ searchParams }: PageProps<'/logowanie/link'>) {
  return (
    <AuthCard>
      <SignInLink token={firstValue((await searchParams).token) ?? ''} />
    </AuthCard>
  );
}
