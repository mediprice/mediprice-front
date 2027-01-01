import type { ServiceRegion } from '@/features/regions/service-region';

/** district는 항목 화면에서 좁힌 시·군·구의 중심이다. */
export type CenterSource =
  'url' | 'area' | 'location' | 'fallback' | 'district';
export type BaseCaptionKey =
  'myLocation' | 'mapCenter' | 'district' | 'seoulCityHall' | 'gyeonggiOffice';

/** 위치를 못 쓰는 사람도 지금 핀이 어디 기준인지(서울시청 등) 시트 머리에서 알게 한다. */
export function baseCaptionKey(
  source: CenterSource,
  region: ServiceRegion,
): BaseCaptionKey {
  if (source === 'location') return 'myLocation';
  if (source === 'district') return 'district';
  if (source === 'fallback')
    return region === 'gyeonggi' ? 'gyeonggiOffice' : 'seoulCityHall';
  return 'mapCenter';
}
