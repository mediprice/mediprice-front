import type { LatLng } from '@/features/map/map-geo';

import {
  buildKakaoRouteScheme,
  buildKakaoSearchUrl,
  buildKakaoWebUrl,
  buildNaverMapUrl,
  buildNaverRouteScheme,
} from './detail-links';

export type DirectionsApp = 'naver' | 'kakao';

export const DIRECTIONS_APPS: readonly DirectionsApp[] = ['naver', 'kakao'];

/** 병원 좌표가 없으면 스킴 없이 웹 검색만 준다. */
export function buildDirections(input: {
  app: DirectionsApp;
  name: string;
  query: string;
  position: LatLng | null;
  /** name은 앱에 출발지로 보일 이름이다(예: 내 위치). */
  origin: (LatLng & { name: string }) | null;
  appname: string;
}): { scheme: string | null; web: string } {
  const { app, name, query, position, origin, appname } = input;
  if (app === 'kakao') {
    return position
      ? {
          scheme: buildKakaoRouteScheme(position, origin),
          web: buildKakaoWebUrl({ ...position, name }),
        }
      : { scheme: null, web: buildKakaoSearchUrl(query) };
  }
  return {
    scheme: position
      ? buildNaverRouteScheme({ ...position, name }, appname, origin)
      : null,
    web: buildNaverMapUrl(query),
  };
}
