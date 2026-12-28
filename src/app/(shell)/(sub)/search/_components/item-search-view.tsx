'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { type ReactNode, useEffect } from 'react';

import { PageContainer } from '@/components/layout/page-container';
import { EmptyState } from '@/components/ui/empty-state';
import {
  regionQuery,
  type ServiceRegion,
  sidoCodesOf,
} from '@/features/regions/service-region';
import { searchQueries, totalCount } from '@/features/search/queries';
import { relaxedKeyword } from '@/features/search/relaxed-keyword';

import { ItemGroupList } from './item-group-list';
import { ListSkeleton } from './list-skeleton';
import { LoadMore } from './load-more';
import { ResultHeader } from './result-header';
import { ResultsError } from './results-error';
import { ResultsLayout } from './results-layout';
import { ZeroResultHints } from './zero-result-hints';

/** S-02 A 항목 결과. 결과 없음·조회 실패에서는 오른쪽 열 대신 안내 패널의 버튼으로 이어 준다. 0건이면 고를 항목이 없으므로 부제를 숨긴다. */
export function ItemSearchView({
  keyword,
  region,
  aside,
}: {
  keyword: string;
  region: ServiceRegion;
  aside: ReactNode;
}) {
  const t = useTranslations('search');
  const sidoCodes = sidoCodesOf(region);
  const primary = useInfiniteQuery(searchQueries.items({ keyword, sidoCodes }));
  /** 0건이면 띄어쓰기·꼬리말을 다듬은 검색어로 한 번 더 찾는다("도수 치료", "임플란트 가격"). */
  const relaxed = relaxedKeyword(keyword);
  const isPrimaryEmpty =
    primary.data?.pages.every((page) => page.content.length === 0) ?? false;
  const fallback = useInfiniteQuery({
    ...searchQueries.items({ keyword: relaxed ?? '', sidoCodes }),
    enabled: isPrimaryEmpty && relaxed !== null,
  });
  const usesFallback =
    isPrimaryEmpty &&
    relaxed !== null &&
    (fallback.data?.pages.some((page) => page.content.length > 0) ?? false);
  const isFallbackPending =
    isPrimaryEmpty && relaxed !== null && fallback.isPending;
  const query = usesFallback ? fallback : primary;
  const total = query.data ? totalCount(query.data.pages) : undefined;
  const pages = query.data?.pages.map((page) => page.content) ?? [];
  const items = pages.flat();
  /** 가격이 있는 항목 하나만 맞으면 고르는 단계 없이 가격 화면으로 바로 보낸다. 기록을 바꿔치기해 뒤로 가도 다시 튕기지 않는다. */
  const only =
    items.length === 1 && !query.hasNextPage && items[0]?.hasPrice
      ? items[0].code
      : undefined;
  const router = useRouter();
  useEffect(() => {
    if (!only) return;
    const search = new URLSearchParams({ ...regionQuery(region), q: keyword });
    router.replace(`/items/${encodeURIComponent(only)}?${search}`);
  }, [only, region, keyword, router]);

  const header = (
    <ResultHeader
      title={
        total === undefined
          ? t('header.itemTitle', { query: keyword })
          : t.rich('header.itemTitleWithCount', {
              query: keyword,
              count: total,
              em: (chunks) => <em>{chunks}</em>,
            })
      }
      description={total === 0 ? undefined : t('header.itemDescription')}
      status={
        total === undefined ? '' : t('header.itemStatus', { count: total })
      }
    />
  );

  if (query.isPending || isFallbackPending || only) {
    return (
      <>
        {header}
        <ResultsLayout>
          <ListSkeleton />
        </ResultsLayout>
      </>
    );
  }
  if (!query.data) {
    return (
      <>
        {header}
        <PageContainer className="pb-section">
          <ResultsError
            error={query.error}
            isRetrying={query.isFetching}
            onRetry={() => void query.refetch()}
          />
        </PageContainer>
      </>
    );
  }
  if (items.length === 0) {
    return (
      <>
        {header}
        <PageContainer className="-mt-2 pb-section lg:mt-2">
          <EmptyState
            icon={<Search />}
            title={t('empty.itemTitle', { query: keyword })}
            description={t('empty.itemDescription')}
            action={<ZeroResultHints keyword={keyword} region={region} />}
          />
        </PageContainer>
      </>
    );
  }
  return (
    <>
      {header}
      <ResultsLayout aside={aside}>
        {usesFallback && relaxed && (
          <p className="rounded-lg bg-surface px-4 py-3 text-body-sm text-text-primary">
            {t('relaxed.notice', { query: keyword, relaxed })}
          </p>
        )}
        <ItemGroupList pages={pages} region={region} />
        <LoadMore
          hasNextPage={query.hasNextPage}
          isFetchingNextPage={query.isFetchingNextPage}
          error={query.isFetchNextPageError ? query.error : null}
          onLoadMore={() => void query.fetchNextPage()}
        />
      </ResultsLayout>
    </>
  );
}
