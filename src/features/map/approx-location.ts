import { coarsenLatLng, isInKorea, type LatLng } from './map-geo';

const CLOUDFLARE = ['cf-iplatitude', 'cf-iplongitude'] as const;
const VERCEL = ['x-vercel-ip-latitude', 'x-vercel-ip-longitude'] as const;

/**
 * 접속 주소(IP)로 어림한 위치를 약 1km 격자로 돌려준다. Cloudflare를 거친 요청은 Cloudflare가 붙인 값만 쓴다(그때 Vercel 값은 Cloudflare 서버의 위치다).
 * 값이 없거나 국내 밖이면 null이다.
 */
export function approxPositionOf(headers: Pick<Headers, 'get'>): LatLng | null {
  const [latKey, lngKey] = headers.get('cf-ray') ? CLOUDFLARE : VERCEL;
  const lat = Number.parseFloat(headers.get(latKey) ?? '');
  const lng = Number.parseFloat(headers.get(lngKey) ?? '');
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const position = { lat, lng };
  return isInKorea(position) ? coarsenLatLng(position) : null;
}
