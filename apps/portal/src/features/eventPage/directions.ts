/**
 * Google Maps directions to a point, by public transport. The start is the signed-in teacher's school address,
 * else left to Google (the visitor's location).
 */
export function directionsHref({ lat, lng }: { readonly lat: number; readonly lng: number }, origin?: string | null): string {
  const params = new URLSearchParams({ api: '1', destination: `${lat},${lng}`, travelmode: 'transit' });
  if (origin) params.set('origin', origin);
  return `https://www.google.com/maps/dir/?${params}`;
}
