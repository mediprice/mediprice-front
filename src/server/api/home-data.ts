import 'server-only';

import type { ApiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { unwrap } from '@/lib/api/unwrap';

import { createPublicApi } from './public-client';

/** 홈 통계·인기 순위는 백엔드가 10분 캐시한다. 같은 주기로 다시 읽는다. */
export const HOME_REVALIDATE_SECONDS = 600;

const homeApi = createPublicApi({ revalidate: HOME_REVALIDATE_SECONDS });

export type SiteStats = components['schemas']['StatsResponse'];

/** 가격이 있는 병원·항목 수, 가격 건수, 데이터 기준일. 장애면 null이다. 홈은 이 값 없이도 그려진다. */
export function fetchSiteStats(client: ApiClient = homeApi) {
  return unwrap(client.GET('/api/stats')).catch(() => null);
}

/** 최근 30일 로그인 이용자가 많이 본 항목(5명 미만이 본 항목은 백엔드가 뺀다). 모자라거나 실패하면 빈 배열이다. */
export function fetchPopularItems(limit: number, client: ApiClient = homeApi) {
  return unwrap(
    client.GET('/api/npay-items/popular', {
      params: { query: { condition: { limit } } },
    }),
  ).catch(() => []);
}
