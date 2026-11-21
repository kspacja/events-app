import type { Metadata } from 'next';
import { connection } from 'next/server';
import { currentEventDay } from '@events/time';
import { DashboardPage } from '@/features/teacher/components/DashboardPage';
import { TEACHER_LABELS as LABELS } from '@/features/teacher/labels';

export const metadata: Metadata = { title: LABELS.myAccount };

export default async function AccountRoute() {
  // Rendered per request, so today is today
  await connection();
  const moment = new Date();
  return <DashboardPage today={currentEventDay(moment)} now={moment.getTime()} />;
}
