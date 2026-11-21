import type { Metadata } from 'next';
import { AuthCard } from '@/features/teacher/components/AuthCard';
import { AuthPanel } from '@/features/teacher/components/AuthPanel';
import { TEACHER_LABELS as LABELS } from '@/features/teacher/labels';

export const metadata: Metadata = { title: LABELS.signInTitle };

/** For a guest who opens an account page directly; elsewhere signing in is a dialog on the green bar. */
export default function SignInPage() {
  return (
    <AuthCard>
      <AuthPanel heading="h1" />
    </AuthCard>
  );
}
