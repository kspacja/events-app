import type { Metadata } from 'next';
import { connection } from 'next/server';
import { currentEventDay } from '@events/time';
import { ConversationPage } from '@/features/teacher/components/ConversationPage';
import { TEACHER_LABELS as LABELS } from '@/features/teacher/labels';

export const metadata: Metadata = { title: LABELS.messages };

export default async function ConversationRoute({ params }: PageProps<'/konto/wiadomosci/[id]'>) {
  const { id } = await params;
  // Rendered per request, so today is today
  await connection();
  return <ConversationPage id={id} today={currentEventDay(new Date())} />;
}
