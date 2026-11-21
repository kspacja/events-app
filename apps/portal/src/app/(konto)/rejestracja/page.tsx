import type { Metadata } from 'next';
import { AuthCard } from '@/features/teacher/components/AuthCard';
import { RegisterForm } from '@/features/teacher/components/RegisterForm';
import { TEACHER_LABELS as LABELS } from '@/features/teacher/labels';
import { RETURN_PARAM, safeReturnTo } from '@/features/teacher/returnTo';
import { firstValue } from '@/lib/searchParams';

export const metadata: Metadata = { title: LABELS.registerTitle };

export default async function RegisterPage({ searchParams }: PageProps<'/rejestracja'>) {
  return (
    <AuthCard title={LABELS.registerTitle} lead={LABELS.registerLead}>
      <RegisterForm returnTo={safeReturnTo(firstValue((await searchParams)[RETURN_PARAM]))} />
    </AuthCard>
  );
}
