import type { LocationAccess } from '@/features/map/location-access';

export type ItemView = 'nearby' | 'regional' | 'waiting';

/** 항목 화면에서 내 주변(지도·거리)과 지역 가격 목록 중 무엇을 보일지. 위치를 못 쓰면 언제든 지역 목록으로 돌아간다. */
export function resolveItemView(input: {
  access: LocationAccess | null;
  geo: 'located' | 'denied' | 'unavailable' | 'outside' | 'pending' | 'idle';
  consentRevoked: boolean;
}): ItemView {
  const { access, geo, consentRevoked } = input;
  if (consentRevoked || access === 'signedOut' || access === 'needsConsent') {
    return 'regional';
  }
  if (geo === 'located') return access === 'ready' ? 'nearby' : 'waiting';
  if (geo === 'pending' || access === null) return 'waiting';
  return 'regional';
}
