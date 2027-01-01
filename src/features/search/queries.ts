import { infiniteQueryOptions, type QueryClient } from '@tanstack/react-query';

import { npayQueries } from '@/features/npay/queries';
import { apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { unwrap } from '@/lib/api/unwrap';

import {
  fetchMergedPage,
  FIRST_PAGE,
  type MergedPage,
  nextCursor,
  type StreamCursor,
} from './merged-page';

const ITEM_PAGE_SIZE = 10;
const HOSPITAL_PAGE_SIZE = 20;

type Schemas = components['schemas'];
type ListedItem = Schemas['NpayItemResponse'];

export type ItemSearchParams = {
  keyword?: string;
  /** 백엔드는 코드 하나만 받으므로 여러 개는 차례로 조회하고, 비어 있으면 분류 조건 없이 검색한다. */
  categoryCodes?: readonly string[];
  /** 가격 요약을 낼 시도 코드로, 비어 있으면 전국이다. */
  sidoCodes: readonly string[];
};

/** hasPrice는 그 지역에 공개 가격이 있는지다. */
export type ItemResult = Omit<Schemas['NpayItemResponse'], 'priceSummary'> & {
  hasPrice: boolean;
};

export type HospitalSearchParams = {
  keyword: string;
  sidoCodes: readonly string[];
};

export const searchKeys = {
  all: ['search'] as const,
  items: (params: ItemSearchParams) =>
    [...searchKeys.all, 'items', params] as const,
  hospitals: (params: HospitalSearchParams) =>
    [...searchKeys.all, 'hospitals', params] as const,
};

/** 첫 페이지가 아직 없으면 undefined다. */
export function totalCount(pages: readonly { totals: number[] }[]) {
  return pages[0]?.totals.reduce((sum, total) => sum + total, 0);
}

/** 요약을 함께 달라고 하므로 priceSummary는 늘 온다(가격이 없으면 빈 요약). */
const listedPriced = (item: ListedItem) => item.priceSummary?.avgPrice != null;

/** 목록 한 페이지를 받고, 함께 온 요약을 상세 화면과 같은 키로 캐시에 넣어 가격 유무를 붙인다. */
async function loadPage(
  client: QueryClient,
  params: ItemSearchParams,
  cursor: StreamCursor,
): Promise<MergedPage<ItemResult>> {
  const page = await fetchMergedPage<ListedItem>(
    (stream, pageIndex) =>
      unwrap(
        apiClient.GET('/api/npay-items', {
          params: {
            query: {
              condition: {
                keyword: params.keyword,
                categoryCode: params.categoryCodes?.[stream],
              },
              priceCondition: {
                sidoCode: [...params.sidoCodes],
                withPriceSummary: true,
                pricedFirst: true,
              },
              pageQuery: { page: pageIndex, size: ITEM_PAGE_SIZE },
            },
          },
        }),
      ),
    Math.max(1, params.categoryCodes?.length ?? 0),
    cursor,
    listedPriced,
  );
  const listedAt = Date.now();
  const content = page.content.map(({ priceSummary, ...item }) => {
    const { queryKey } = npayQueries.summaryIn(item.code, params.sidoCodes);
    /** 상세 화면이 그 뒤에 받은 요약이 있으면 목록의 값으로 덮지 않는다. */
    const cachedAt = client.getQueryState(queryKey)?.dataUpdatedAt ?? 0;
    if (priceSummary && cachedAt <= listedAt)
      client.setQueryData(queryKey, priceSummary, { updatedAt: listedAt });
    return { ...item, hasPrice: priceSummary?.avgPrice != null };
  });
  return { ...page, content };
}

export const searchQueries = {
  /** 가격 유무를 페이지에 붙여 두어, 화면이 가격 없는 항목을 따로 모아도 행이 나중에 움직이지 않는다. */
  items: (params: ItemSearchParams) =>
    infiniteQueryOptions({
      queryKey: searchKeys.items(params),
      queryFn: ({ pageParam, client }) => loadPage(client, params, pageParam),
      initialPageParam: FIRST_PAGE,
      getNextPageParam: nextCursor,
    }),

  hospitals: (params: HospitalSearchParams) =>
    infiniteQueryOptions({
      queryKey: searchKeys.hospitals(params),
      queryFn: ({ pageParam }) =>
        fetchMergedPage<Schemas['HospitalSummaryResponse']>(
          (stream, page) =>
            unwrap(
              apiClient.GET('/api/hospitals', {
                params: {
                  query: {
                    condition: {
                      keyword: params.keyword,
                      sidoCode: params.sidoCodes.slice(stream, stream + 1),
                    },
                    pageQuery: { page, size: HOSPITAL_PAGE_SIZE },
                  },
                },
              }),
            ),
          Math.max(1, params.sidoCodes.length),
          pageParam,
        ),
      initialPageParam: FIRST_PAGE,
      getNextPageParam: nextCursor,
    }),
};
