import type { Metadata } from 'next';
import { ConversationPage } from '@/features/teacher/components/ConversationPage';
import { TEACHER_LABELS as LABELS } from '@/features/teacher/labels';

export const metadata: Metadata = { title: LABELS.messages };

export default async function ConversationRoute({ params }: PageProps<'/konto/wiadomosci/[id]'>) {
  return <ConversationPage id={(await params).id} />;
}
