'use client';

import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { CircleAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { variantQuery } from '@/features/hospitals/detail-links';
import { HospitalPriceGroupCard } from '@/features/npay/components/hospital-price-group-card';
import { groupPricesByHospital } from '@/features/npay/group-prices';
import { formatItemPath } from '@/features/npay/item-name';
import {
  buildPriceFiltersQuery,
  type PriceFilters,
} from '@/features/npay/price-filters';
import type { HospitalPrice } from '@/features/npay/price-stream';
import { npayQueries } from '@/features/npay/queries';
import { representativeVariant } from '@/features/npay/representative-price';
import { useRecordRecentItem } from '@/features/recent-items/use-recent-items';
import { errorMessageKey } from '@/lib/api/error-message';

import { ActiveFilterChips } from './active-filter-chips';
import { PriceListFooter } from './price-list-footer';
import { PriceListSkeleton } from './price-list-skeleton';
import { PriceScopeNotice } from './price-scope-notice';
import { SortMenu } from './sort-menu';
import { RESULTS_HEADING_ID } from './use-apply-filters';
import { useItemReady } from './use-item-ready';
import { useComparableSummary } from './use-price-summary';
import { ZeroResults } from './zero-results';

/** "더 보기"로 읽은 행은 기존 병원 줄에 합쳐진다. */
export function PriceResults({
  code,
  filters,
}: {
  code: string;
  filters: PriceFilters;
}) {
  const t = useTranslations('items.list');
  const tScope = useTranslations('items.scope');
  const tErrors = useTranslations('errors');
  const tActions = useTranslations('common.actions');
  const isReady = useItemReady(code);
  const item = useQuery(npayQueries.detail(code));
  /** 다시 온 사람을 위해 이 기기에만 최근 본 항목을 남긴다(홈 검색창 아래 칩). */
  useRecordRecentItem(
    item.data
      ? { code, name: formatItemPath(item.data.name, item.data.mdivName) }
      : null,
  );
  /** 범위가 평균에서 나오므로 요약을 받은 뒤 목록을 읽고, 요약이 실패하면 범위 없이 읽는다. */
  const { summary, band, conditions, bandSummary } = useComparableSummary(
    code,
    filters,
  );
  const query = useInfiniteQuery({
    ...npayQueries.priceList(code, { conditions, sort: filters.sort }),
    enabled: isReady && (filters.prices === 'all' || !summary.isPending),
  });
  const groups = groupPricesByHospital(
    query.data?.pages.flatMap((page) => page.rows) ?? [],
  );
  /** 꼬리표는 대표 가격과 평균으로 정해지므로, 대표 가격이 앞 줄과 같으면 꼬리표도 같다. */
  const tagPrices = groups.map(
    (group) =>
      representativeVariant(group.variants, filters.sort)?.variant.price,
  );
  const total = band
    ? bandSummary.data?.hospitalCount
    : summary.data?.hospitalCount;
  const excludedCount =
    band && summary.data && bandSummary.data
      ? summary.data.priceCount - bandSummary.data.priceCount
      : 0;
  const backQuery = buildPriceFiltersQuery(filters);
  /** 행이 크게 보여 준 세부 항목을 넘겨, 병원 화면의 가격·평균 비교 문장이 그 행과 같은 세부 항목을 말하게 한다. */
  const hospitalQuery = (variant: HospitalPrice) =>
    new URLSearchParams({
      item: code,
      ...(backQuery && { back: backQuery }),
      ...(variant.itemName &&
        variantQuery({ name: variant.itemName, price: variant.price })),
    }).toString();

  return (
    <section
      aria-labelledby={RESULTS_HEADING_ID}
      className="flex flex-col gap-1"
    >
      <h2 id={RESULTS_HEADING_ID} tabIndex={-1} className="sr-only">
        {t('title')}
      </h2>
      <div className="flex min-h-11 items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
          <p
            aria-live="polite"
            className="text-label-bold text-text-primary lg:text-heading"
          >
            {total !== undefined
              ? summary.data && summary.data.hospitalCount > total
                ? t('countOf', {
                    count: total,
                    all: summary.data.hospitalCount,
                  })
                : t('count', { count: total })
              : !summary.isError && <Skeleton className="h-5.5 w-24 lg:h-7" />}
          </p>
          <PriceScopeNotice
            code={code}
            filters={filters}
            excludedCount={excludedCount}
          />
          <ActiveFilterChips code={code} filters={filters} />
        </div>
        <div className="hidden lg:block">
          <SortMenu code={code} filters={filters} />
        </div>
      </div>

      {filters.prices === 'all' && (
        <p className="text-caption text-text-secondary">
          {tScope('all')} {tScope('reason')}
        </p>
      )}
      {summary.isError && !query.isError && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-body-sm text-text-secondary">
          <p>{t('summaryFailed')}</p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => void summary.refetch()}
          >
            {tActions('retry')}
          </Button>
        </div>
      )}

      {query.isPending ? (
        <PriceListSkeleton />
      ) : query.isError ? (
        <EmptyState
          icon={<CircleAlert />}
          title={t('loadErrorTitle')}
          description={tErrors(errorMessageKey(query.error))}
          action={
            <Button
              variant="tint"
              size="md"
              onClick={() => {
                if (summary.isError) void summary.refetch();
                if (item.isError) void item.refetch();
                void query.refetch();
              }}
            >
              {tActions('retry')}
            </Button>
          }
        />
      ) : groups.length === 0 && !query.hasNextPage ? (
        <ZeroResults code={code} filters={filters} />
      ) : (
        <>
          <ul className="flex flex-col divide-y divide-hairline">
            {groups.map((group, index) => (
              <li key={group.ykiho}>
                <HospitalPriceGroupCard
                  group={group}
                  hrefFor={(variant) =>
                    `/hospitals/${encodeURIComponent(group.ykiho)}?${hospitalQuery(variant)}`
                  }
                  summary={summary.data}
                  sort={filters.sort}
                  isTagRepeated={
                    index > 0 && tagPrices[index] === tagPrices[index - 1]
                  }
                />
              </li>
            ))}
          </ul>
          <PriceListFooter
            code={code}
            filters={filters}
            query={query}
            pagesRead={query.data?.pages.length ?? 0}
            total={total}
            shown={groups.length}
          />
        </>
      )}
    </section>
  );
}
