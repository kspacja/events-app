'use client';

import { localityIdSchema } from '@events/contract/localities';
import { DEFAULT_RADIUS_KM } from '@/features/locality/place';
import { rememberPlace } from '@/features/locality/placeCookies';
import type { TeacherAccount } from './teacherData';

/** The calendar starts at the Miejscowość of the profile's address. */
export function placeCalendarAtAddress(account: TeacherAccount) {
  const id = localityIdSchema.safeParse(account.profile.address?.locality?.id);
  if (id.success) rememberPlace({ localityId: id.data, radiusKm: DEFAULT_RADIUS_KM });
}
