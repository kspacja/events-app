import type { Metadata } from 'next';
import { ProfilePage } from '@/features/teacher/components/ProfilePage';
import { TEACHER_LABELS as LABELS } from '@/features/teacher/labels';

export const metadata: Metadata = { title: LABELS.profileTitle };

export default function ProfileRoute() {
  return <ProfilePage />;
}
