import type { ServiceRegion } from '@/features/regions/service-region';

export type CenterSource = 'url' | 'area' | 'location' | 'fallback';
export type BaseCaptionKey =
  'myLocation' | 'mapCenter' | 'seoulCityHall' | 'gyeonggiOffice';

/** 시트 머리에 "어디 기준인지" 한 줄. 위치를 못 쓰는 사람도 지금 핀이 서울시청 둘레라는 걸 숨김 높이에서 알게 한다. */
export function baseCaptionKey(
  source: CenterSource,
  region: ServiceRegion,
): BaseCaptionKey {
  if (source === 'location') return 'myLocation';
  if (source === 'fallback')
    return region === 'gyeonggi' ? 'gyeonggiOffice' : 'seoulCityHall';
  return 'mapCenter';
}
