import { NextResponse, type NextRequest } from 'next/server';
import { currentEventDay } from '@events/time';
import { DEFAULT_RADIUS_KM, LOCALITY_PARAM, RADIUS_PARAM, type Place } from '@/features/locality/place';
import {
  GUESSED_COOKIE,
  MOCK_GUESS,
  PLACE_COOKIE,
  RADIUS_COOKIE,
  rememberedPlace,
  WHOLE_COUNTRY,
} from '@/features/locality/placeCookies';
import { monthOf } from '@/features/schools/monthCalendar';
import { schoolsMonthHref } from '@/features/schools/schoolsHref';

/** Real IP guessing comes with the API's nearest-city lookup (step F); until then only MSW guesses. */
function guess(): Place | null {
  return process.env.API_MOCKING === 'enabled' ? { localityId: MOCK_GUESS, radiusKm: DEFAULT_RADIUS_KM } : null;
}

function withPlace(url: URL, place: Place): URL {
  url.searchParams.set(LOCALITY_PARAM, place.localityId);
  url.searchParams.set(RADIUS_PARAM, String(place.radiusKm));
  return url;
}

/** Goes on to the page, or redirects when the address had to change. */
function onward(request: NextRequest, url: URL) {
  return url.pathname === request.nextUrl.pathname ? NextResponse.next() : NextResponse.redirect(url);
}

/**
 * The home page is the current schools month (stage 3.13), a real redirect in one step.
 * The month without a Miejscowość in the URL starts where the visitor left off, or at a guess;
 * redirecting keeps the place in the URL, which every part of the page reads.
 */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  if (url.pathname === '/') url.pathname = schoolsMonthHref(monthOf(currentEventDay(new Date())));
  if (url.searchParams.has(LOCALITY_PARAM)) return onward(request, url);

  const remembered = rememberedPlace(request.cookies.get(PLACE_COOKIE)?.value, request.cookies.get(RADIUS_COOKIE)?.value);
  if (remembered === WHOLE_COUNTRY) return onward(request, url);
  if (remembered) return NextResponse.redirect(withPlace(url, remembered));

  const guessed = guess();
  if (!guessed) return onward(request, url);
  const response = NextResponse.redirect(withPlace(url, guessed));
  // A session cookie: the "is this right?" note shows until a choice or the browser closes
  response.cookies.set(GUESSED_COOKIE, guessed.localityId, { path: '/', sameSite: 'lax' });
  return response;
}

export const config = {
  // The home page and month paths only (stage 3.13), so other pages keep their own address
  matcher: ['/', '/:month(\\d{4}-(?:0[1-9]|1[0-2]))'],
};
