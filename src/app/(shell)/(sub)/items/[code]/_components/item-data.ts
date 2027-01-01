import 'server-only';

import { dehydrate } from '@tanstack/react-query';
import { notFound } from 'next/navigation';

import { parseItemParam } from '@/features/hospitals/detail-links';
import { comparableBand } from '@/features/npay/average-verdict';
import {
  buildPriceFiltersQuery,
  type PriceFilters,
  toPriceConditions,
} from '@/features/npay/price-filters';
import { npayQueries } from '@/features/npay/queries';
import { DEFAULT_REGION, sidoCodesOf } from '@/features/regions/service-region';
import { getRequestQueryClient, loadOrNotFound } from '@/server/api/prefetch';
import { publicApi } from '@/server/api/public-client';

/** 백엔드가 늦거나 실패하면 404가 아니라 null이라 브라우저가 다시 읽는다. */
export function loadItem(code: string) {
  if (!parseItemParam(code)) notFound();
  return loadOrNotFound(() =>
    getRequestQueryClient().fetchQuery(npayQueries.detail(code, publicApi)),
  );
}

/** 실패하면 null이라 제목·설명에서 평균만 빠진다. */
export function loadDefaultSummary(code: string) {
  return getRequestQueryClient()
    .fetchQuery(
      npayQueries.summaryIn(code, sidoCodesOf(DEFAULT_REGION), publicApi),
    )
    .catch(() => null);
}

/** 가격 목록은 기본 조건(쿼리 없는 주소)에서만 읽어, 필터 이동이 느린 조회를 기다리지 않게 한다. */
export async function prefetchItemPage(code: string, filters: PriceFilters) {
  const queryClient = getRequestQueryClient();
  const isCanonical = buildPriceFiltersQuery(filters) === '';
  const prefetchList = async () => {
    const summary = await loadDefaultSummary(code);
    const band = comparableBand(summary?.avgPrice);
    if (!isCanonical || !band) return;
    const conditions = toPriceConditions(filters, band);
    await Promise.all([
      queryClient.prefetchInfiniteQuery(
        npayQueries.priceList(
          code,
          { conditions, sort: filters.sort },
          publicApi,
        ),
      ),
      queryClient.prefetchQuery(
        npayQueries.summaryOf(code, conditions, publicApi),
      ),
    ]);
  };
  await Promise.all([loadItem(code), prefetchList()]);
  return dehydrate(queryClient);
}
