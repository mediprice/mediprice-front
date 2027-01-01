'use client';

import { useQueries, useQuery } from '@tanstack/react-query';

import {
  comparisonBasis,
  summarizeComparison,
} from '@/features/comparison/compare-basis';
import { latestDate } from '@/features/comparison/compare-rows';
import type {
  ComparisonHospital,
  ComparisonItem,
} from '@/features/comparison/queries';
import { priceRowName } from '@/features/hospitals/price-groups';
import { hospitalQueries } from '@/features/hospitals/queries';
import { comparableBand } from '@/features/npay/average-verdict';
import { npayQueries } from '@/features/npay/queries';
import { DEFAULT_REGION, sidoCodesOf } from '@/features/regions/service-region';
import { timeoutSignal } from '@/lib/timeout-signal';

/** 적용일은 보조 정보라 응답이 늦어도 표가 계속 불러오는 중으로 보이지 않게 이 시간 뒤에는 "–"로 둔다. */
const DATE_TIMEOUT_MS = 8000;

/** 병원별 세부 항목은 적용일과, 같은 세부 항목끼리 견줄 수 있는지 보는 데 쓴다. */
export function useComparisonBasis({
  hospitals,
  itemRow,
  isTableSettled,
}: {
  hospitals: readonly ComparisonHospital[];
  itemRow: ComparisonItem | null;
  /** 비교 표를 오류 없이 다 받았는지다. */
  isTableSettled: boolean;
}) {
  const variantQueries = useQueries({
    queries: hospitals.map((hospital) => {
      const options = hospitalQueries.itemPrices(
        hospital.ykiho,
        itemRow?.npayCode ?? '',
        itemRow?.itemName ?? '',
      );
      return {
        ...options,
        queryFn: async (
          context: Parameters<NonNullable<typeof options.queryFn>>[0],
        ) => {
          const timeout = timeoutSignal(DATE_TIMEOUT_MS, context.signal);
          try {
            return (
              (await options.queryFn?.({
                ...context,
                signal: timeout.signal,
              })) ?? []
            );
          } finally {
            timeout.clear();
          }
        },
        enabled: itemRow != null,
        /** 보조 정보라 실패하면 다시 기다리게 하지 않고 바로 "–"로 둔다. */
        retry: false,
      };
    }),
  });
  const isVariantsPending = variantQueries.some(
    (query) => query.fetchStatus === 'fetching' && !query.data,
  );
  /** 서울·경기 평균의 1/3~3배 밖 가격(시간·횟수가 다른 세부 항목)은 결론에 쓰지 않는다. */
  const regional = useQuery({
    ...npayQueries.summaryIn(
      itemRow?.npayCode ?? '',
      sidoCodesOf(DEFAULT_REGION),
    ),
    enabled: itemRow != null,
  });
  const band = comparableBand(regional.data?.avgPrice);
  const basis = itemRow
    ? comparisonBasis(
        itemRow,
        hospitals,
        variantQueries.map((query) =>
          query.data?.map((row) => ({
            name: priceRowName(row),
            price: row.price,
          })),
        ),
        band,
      )
    : null;
  /** 세부 항목을 받을 때까지(최대 DATE_TIMEOUT_MS) 결론을 미뤄, 제목과 표의 기준 가격이 중간에 바뀌지 않게 한다. */
  const settledBasis =
    basis && isTableSettled && !isVariantsPending && !regional.isLoading
      ? basis
      : null;
  const summary = settledBasis
    ? summarizeComparison(settledBasis, hospitals)
    : null;

  /** undefined는 불러오는 중, null은 날짜 없음(실패·미공개 포함)이다. */
  const dates = variantQueries.map((query) =>
    query.data
      ? latestDate(query.data.map((row) => row.startDate))
      : query.fetchStatus === 'fetching'
        ? undefined
        : null,
  );

  return { basis, settledBasis, summary, dates, isVariantsPending };
}
