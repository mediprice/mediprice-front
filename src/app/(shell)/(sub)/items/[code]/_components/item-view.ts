import type { LocationAccess } from '@/features/map/location-access';
import {
  defaultRadius,
  RADIUS_OPTIONS,
  type RadiusOption,
} from '@/features/map/map-geo';
import type { NearbySort } from '@/features/map/queries';

export type ItemView = 'nearby' | 'regional' | 'waiting';

/** 항목 화면에서 내 주변(지도·거리)과 지역 가격 목록 중 무엇을 보일지. 위치를 못 쓰면 언제든 지역 목록으로 돌아간다. */
export function resolveItemView(input: {
  access: LocationAccess | null;
  geo: 'located' | 'denied' | 'unavailable' | 'outside' | 'pending' | 'idle';
}): ItemView {
  const { access, geo } = input;
  if (access === 'signedOut' || access === 'needsConsent') return 'regional';
  if (geo === 'located') return access === 'ready' ? 'nearby' : 'waiting';
  if (geo === 'pending' || access === null) return 'waiting';
  return 'regional';
}

export type NearbyOptions = { sort: NearbySort; radius: RadiusOption };

/** 내 주변 보기의 정렬·반경을 주소에서 읽는다(병원 상세를 보고 돌아와도 남게). 좌표는 주소에 두지 않는다. */
export function readNearbyOptions(params: {
  get: (key: string) => string | null;
}): NearbyOptions {
  const radius = RADIUS_OPTIONS.find(
    (option) => String(option) === params.get('radius'),
  );
  return {
    sort: params.get('near') === 'price' ? 'price' : 'distance',
    radius: radius ?? defaultRadius(true),
  };
}

/** 지금 주소의 다른 조건은 두고 정렬·반경만 고친 쿼리 문자열. 기본값은 쓰지 않는다. */
export function writeNearbyOptions(search: string, options: NearbyOptions) {
  const params = new URLSearchParams(search);
  if (options.sort === 'price') params.set('near', 'price');
  else params.delete('near');
  if (options.radius === defaultRadius(true)) params.delete('radius');
  else params.set('radius', String(options.radius));
  return params.toString();
}

/** 가격 낮은 순에서 같은 가격이면 가까운 병원을 먼저 둔다. 가격이 없는 병원은 맨 뒤다. */
export function byPriceThenDistance<
  T extends { minPrice: number | null; distanceMeters: number },
>(hospitals: readonly T[]): T[] {
  return [...hospitals].sort(
    (a, b) =>
      (a.minPrice ?? Infinity) - (b.minPrice ?? Infinity) ||
      a.distanceMeters - b.distanceMeters,
  );
}
