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

/** 고른 앱의 대중교통 길찾기 스킴과 웹 링크. 병원 좌표가 없으면 스킴 없이 웹 검색만 준다. */
export function buildDirections(input: {
  app: DirectionsApp;
  name: string;
  query: string;
  position: LatLng | null;
  /** 기기에서 잡은 내 위치와 앱에 보일 이름(예: 내 위치). */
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
