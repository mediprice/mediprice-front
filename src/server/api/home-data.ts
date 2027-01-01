import 'server-only';

import type { ApiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { unwrap } from '@/lib/api/unwrap';

import { createPublicApi } from './public-client';

/** 홈 통계·인기 순위는 백엔드가 10분 캐시하므로 같은 주기로 다시 읽는다. */
export const HOME_REVALIDATE_SECONDS = 600;

const homeApi = createPublicApi({ revalidate: HOME_REVALIDATE_SECONDS });

export type SiteStats = components['schemas']['StatsResponse'];

/** 통계 없이도 화면이 그려지므로 장애면 서버 로그만 남기고 null이다. */
export function fetchSiteStats(client: ApiClient = homeApi) {
  return unwrap(client.GET('/api/stats')).catch((error: unknown) => {
    console.warn('home: site stats unavailable', error);
    return null;
  });
}

/** 최근 30일 로그인 이용자가 많이 본 항목이며(5명 미만은 백엔드가 뺀다), 순위 없이도 화면이 그려지므로 실패하면 서버 로그만 남기고 빈 배열이다. */
export function fetchPopularItems(limit: number, client: ApiClient = homeApi) {
  return unwrap(
    client.GET('/api/npay-items/popular', {
      params: { query: { condition: { limit } } },
    }),
  ).catch((error: unknown) => {
    console.warn('home: popular items unavailable', error);
    return [];
  });
}
