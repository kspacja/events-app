import { NextResponse } from 'next/server';
import { loadEventPage } from '@/features/eventPage/eventPageSource';
import { logger } from '@/lib/logger';

/** Lines stopping near the event's venue, for the details dialog of a signed-in teacher (stage 3.12). */
export async function GET(_request: Request, { params }: RouteContext<'/api/transit/[eventId]'>) {
  const { eventId } = await params;
  try {
    const page = await loadEventPage(eventId);
    return NextResponse.json({ lines: page?.transit?.lines ?? [] });
  } catch (error: unknown) {
    logger.error('Transit lookup failed', { eventId, error });
    return NextResponse.json({ error: 'Transit is temporarily unavailable.' }, { status: 502 });
  }
}
