import type { LocationAccess } from '@/features/map/location-access';
import {
  defaultRadius,
  RADIUS_OPTIONS,
  type RadiusOption,
} from '@/features/map/map-geo';
import type { NearbySort } from '@/features/map/queries';

export type ItemView = 'nearby' | 'regional' | 'waiting';

/** 위치를 못 쓰면 언제든 지역 목록으로 돌아간다. */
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

/** 병원 상세를 보고 돌아와도 남게 정렬·반경은 주소에 두고, 좌표는 두지 않는다. */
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

export function writeNearbyOptions(search: string, options: NearbyOptions) {
  const params = new URLSearchParams(search);
  if (options.sort === 'price') params.set('near', 'price');
  else params.delete('near');
  if (options.radius === defaultRadius(true)) params.delete('radius');
  else params.set('radius', String(options.radius));
  return params.toString();
}

export function byPriceThenDistance<
  T extends { minPrice: number | null; distanceMeters: number },
>(hospitals: readonly T[]): T[] {
  return [...hospitals].sort(
    (a, b) =>
      (a.minPrice ?? Infinity) - (b.minPrice ?? Infinity) ||
      a.distanceMeters - b.distanceMeters,
  );
}
