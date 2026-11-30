import type { LocationAccess } from '@/features/map/location-access';
import type { LatLng, RadiusOption } from '@/features/map/map-geo';

import type { CenterSource } from './base-caption';

type Search = { center: LatLng; radius: RadiusOption };

/** 내 위치로 찾던 중에 로그아웃하거나 위치 동의를 거두면 지역 중심으로 옮긴다. 상태를 다시 받는 중(null)이면 그대로 둔다. */
export function searchAfterLocationLoss(input: {
  access: LocationAccess | null;
  source: CenterSource;
  search: Search | null;
  fallback: LatLng;
}): { search: Search; source: 'fallback' } | null {
  const { access, source, search, fallback } = input;
  if (source !== 'location' || !search) return null;
  if (access === null || access === 'ready') return null;
  return {
    search: { center: fallback, radius: search.radius },
    source: 'fallback',
  };
}

export function visiblePosition(
  access: LocationAccess | null,
  position: LatLng | null,
): LatLng | null {
  return access === 'ready' ? position : null;
}
