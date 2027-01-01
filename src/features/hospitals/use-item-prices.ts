'use client';

import { useQuery } from '@tanstack/react-query';

import { sortVariantRows } from '@/features/hospitals/price-groups';
import {
  pickSeries,
  summarizePriceTrend,
} from '@/features/hospitals/price-history';
import { hospitalQueries } from '@/features/hospitals/queries';
import { npayQueries } from '@/features/npay/queries';
import {
  type ServiceRegion,
  sidoCodesOf,
} from '@/features/regions/service-region';

export function useItemPrices(ykiho: string, item: string | null) {
  const detail = useQuery({
    ...npayQueries.detail(item ?? ''),
    enabled: item != null,
  });
  const name = detail.data?.name;
  const prices = useQuery({
    ...hospitalQueries.itemPrices(ykiho, item ?? '', name ?? ''),
    enabled: item != null && name != null,
    select: sortVariantRows,
  });

  return {
    displayName:
      detail.data?.detailName ?? detail.data?.sdivName ?? detail.data?.name,
    rows: prices.data,
    isPending: detail.isPending || prices.isPending,
    /** 꺼진 쿼리도 isPending이라 항목이 없으면 false가 되게 한다. */
    isNamePending: item != null && detail.isPending,
    error: detail.error ?? prices.error,
    refetch: () => (detail.isError ? detail.refetch() : prices.refetch()),
  };
}

export type ItemPrices = ReturnType<typeof useItemPrices>;

export function usePriceTrend(
  ykiho: string,
  item: string | null,
  variant: string | null,
) {
  const history = useQuery({
    ...hospitalQueries.priceHistory(ykiho, { npayCode: item ?? '' }),
    enabled: item != null,
  });
  const series = history.data
    ? pickSeries(history.data.series, variant)
    : undefined;

  return {
    isPending: history.isPending,
    error: history.error,
    refetch: () => history.refetch(),
    series,
    summary: summarizePriceTrend(series?.points ?? []),
  };
}

export type PriceTrendState = ReturnType<typeof usePriceTrend>;

export function useRegionSummary(item: string | null, region: ServiceRegion) {
  return useQuery({
    ...npayQueries.summaryIn(item ?? '', sidoCodesOf(region)),
    enabled: item != null,
  });
}

export type RegionSummaryState = ReturnType<typeof useRegionSummary>;
