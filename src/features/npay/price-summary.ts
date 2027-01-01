import type { components } from '@/lib/api/schema';

export type PriceSummary = components['schemas']['PriceSummaryResponse'];

/** 병원·가격 수는 시도끼리 겹치지 않으므로 더하고, 평균은 가격 수로 가중한다. */
export function mergeSummaries(
  npayCode: string,
  summaries: PriceSummary[],
): PriceSummary {
  const priced = summaries.filter((summary) => summary.priceCount > 0);
  const priceCount = priced.reduce((sum, s) => sum + s.priceCount, 0);
  const present = (pick: (summary: PriceSummary) => number | null) =>
    priced.map(pick).filter((value): value is number => value != null);
  const mins = present((s) => s.minPrice);
  const maxes = present((s) => s.maxPrice);

  return {
    npayCode,
    minPrice: mins.length ? Math.min(...mins) : null,
    maxPrice: maxes.length ? Math.max(...maxes) : null,
    avgPrice: priceCount
      ? Math.round(
          priced.reduce((sum, s) => sum + (s.avgPrice ?? 0) * s.priceCount, 0) /
            priceCount,
        )
      : null,
    priceCount,
    hospitalCount: summaries.reduce((sum, s) => sum + s.hospitalCount, 0),
  };
}
