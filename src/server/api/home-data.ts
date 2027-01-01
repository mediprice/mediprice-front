import 'server-only';

import type { ApiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { unwrap } from '@/lib/api/unwrap';

import { createPublicApi } from './public-client';

/** 홈 통계·인기 순위는 백엔드가 10분 캐시하므로 같은 주기로 다시 읽는다. */
export const HOME_REVALIDATE_SECONDS = 600;

const homeApi = createPublicApi({ revalidate: HOME_REVALIDATE_SECONDS });

export type SiteStats = components['schemas']['StatsResponse'];

/** 홈은 이 값 없이도 그려지므로 장애면 null이다. */
export function fetchSiteStats(client: ApiClient = homeApi) {
  return unwrap(client.GET('/api/stats')).catch(() => null);
}

/** 최근 30일 로그인 이용자가 많이 본 항목이며(5명 미만은 백엔드가 뺀다), 실패하면 빈 배열이다. */
export function fetchPopularItems(limit: number, client: ApiClient = homeApi) {
  return unwrap(
    client.GET('/api/npay-items/popular', {
      params: { query: { condition: { limit } } },
    }),
  ).catch(() => []);
}
