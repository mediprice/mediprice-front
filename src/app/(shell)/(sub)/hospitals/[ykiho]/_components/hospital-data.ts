import 'server-only';

import { dehydrate } from '@tanstack/react-query';
import { notFound } from 'next/navigation';

import { parseYkiho } from '@/features/hospitals/detail-links';
import { hospitalQueries } from '@/features/hospitals/queries';
import { npayQueries } from '@/features/npay/queries';
import {
  type ServiceRegion,
  sidoCodesOf,
} from '@/features/regions/service-region';
import { getRequestQueryClient, loadOrNotFound } from '@/server/api/prefetch';
import { publicApi } from '@/server/api/public-client';

/** 백엔드가 늦거나 실패하면 404가 아니라 null이라 브라우저가 다시 읽는다. */
export function loadHospital(ykiho: string) {
  if (!parseYkiho(ykiho)) notFound();
  return loadOrNotFound(() =>
    getRequestQueryClient().fetchQuery(
      hospitalQueries.detail(ykiho, publicApi),
    ),
  );
}

/** 선택 카드가 첫 화면에서 쓰는 쿼리와 같은 키로 채운다. */
async function prefetchSelectedItem(
  ykiho: string,
  item: string,
  region: ServiceRegion,
) {
  const queryClient = getRequestQueryClient();
  /** 항목 이름을 못 받으면 가격만 건너뛰고, 실패한 쿼리는 브라우저가 다시 읽는다. */
  const loadPrices = async () => {
    const detail = await queryClient
      .fetchQuery(npayQueries.detail(item, publicApi))
      .catch(() => null);
    if (!detail) return;
    await queryClient.prefetchQuery(
      hospitalQueries.itemPrices(ykiho, item, detail.name, publicApi),
    );
  };
  await Promise.all([
    loadPrices(),
    queryClient.prefetchQuery(
      hospitalQueries.priceHistory(ykiho, { npayCode: item }, publicApi),
    ),
    queryClient.prefetchQuery(
      npayQueries.summaryIn(item, sidoCodesOf(region), publicApi),
    ),
  ]);
}

/** 실패한 쿼리는 dehydrate에서 빠져 브라우저가 다시 읽는다. */
export async function prefetchHospitalPage(
  ykiho: string,
  selected: { item: string; region: ServiceRegion } | null,
) {
  const queryClient = getRequestQueryClient();
  await Promise.all([
    loadHospital(ykiho),
    queryClient.prefetchInfiniteQuery(
      hospitalQueries.priceList(ykiho, {}, publicApi),
    ),
    selected && prefetchSelectedItem(ykiho, selected.item, selected.region),
  ]);
  return dehydrate(queryClient);
}
