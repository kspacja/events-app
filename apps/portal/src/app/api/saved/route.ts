import { NextResponse, type NextRequest } from 'next/server';
import { SAVED_IDS_LIMIT } from '@/features/teacher/savedContract';
import { savedOverview } from '@/features/teacher/savedSource';
import { logger } from '@/lib/logger';

/** The teacher's saved events as they are now; the saved list itself lives in the browser (stage 3.12). */
export async function GET(request: NextRequest) {
  const ids = [...new Set((request.nextUrl.searchParams.get('ids') ?? '').split(',').filter(Boolean))];
  if (ids.length > SAVED_IDS_LIMIT) return NextResponse.json({ error: `At most ${SAVED_IDS_LIMIT} events.` }, { status: 400 });
  try {
    return NextResponse.json({ events: await savedOverview(ids, Date.now()) });
  } catch (error: unknown) {
    logger.error('Saved events lookup failed', { error });
    return NextResponse.json({ error: 'Saved events are temporarily unavailable.' }, { status: 502 });
  }
}
