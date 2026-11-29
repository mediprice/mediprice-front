import type { LocationAccess } from './location-access';

/** 동의 현황을 다시 받는 동안(null)에는 마지막으로 안 값을 유지해, 탭을 오갈 때마다 위치 화면이 접혔다 펴지지 않게 한다. */
export function stableAccess(
  previous: LocationAccess | null,
  current: LocationAccess | null,
): LocationAccess | null {
  return current ?? previous;
}
