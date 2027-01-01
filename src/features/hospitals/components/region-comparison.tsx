'use client';

import { useQuery } from '@tanstack/react-query';
import { Equal, Info, TrendingDown, TrendingUp } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { RangeBar } from '@/components/ui/range-bar';
import { Skeleton } from '@/components/ui/skeleton';
import type { RegionSummaryState } from '@/features/hospitals/use-item-prices';
import { useStickyError } from '@/features/hospitals/use-sticky-error';
import {
  comparableBand,
  judgeAgainstAverage,
} from '@/features/npay/average-verdict';
import { toPriceConditions } from '@/features/npay/price-filters';
import { npayQueries } from '@/features/npay/queries';
import type { ServiceRegion } from '@/features/regions/service-region';
import { cn } from '@/lib/utils';

import { SectionError } from './section-error';

const DIRECTION_STYLE = {
  below: { icon: TrendingDown, tone: 'text-positive' },
  above: { icon: TrendingUp, tone: 'text-warning' },
  same: { icon: Equal, tone: 'text-text-primary' },
  incomparable: { icon: Info, tone: 'text-text-secondary' },
} as const;

export function RegionComparison({
  item,
  price,
  summary,
  region: regionId,
}: {
  item: string;
  price: number;
  summary: RegionSummaryState;
  region: ServiceRegion;
}) {
  const t = useTranslations('hospitals.detail.selected');
  const region = useTranslations('common.region')(regionId);
  const failure = useStickyError(summary.error, summary.refetch);
  /** 막대의 최저~최고와 병원 수는 항목 목록처럼 평균과 견줄 수 있는 가격 범위로 그린다. */
  const band = comparableBand(summary.data?.avgPrice);
  const comparable = useQuery({
    ...npayQueries.summaryOf(
      item,
      toPriceConditions({ region: regionId, sort: 'price_asc' }, band),
    ),
    enabled: band !== null,
  });

  if (failure.error) {
    return (
      <SectionError
        error={failure.error}
        onRetry={() => void failure.retry()}
        isRetrying={failure.isRetrying}
      />
    );
  }
  if (summary.isPending || (band !== null && comparable.isPending)) {
    return <RegionComparisonSkeleton />;
  }
  const data = summary.data;
  const verdict = data ? judgeAgainstAverage(price, data.avgPrice) : null;
  if (!data || !verdict || data.priceCount === 0 || data.avgPrice == null) {
    return (
      <p className="text-body-sm text-text-secondary">
        {t('noRegionPrice', { region })}
      </p>
    );
  }
  /** 비교할 수 없는 가격(범위 밖)이면 점이 범위 안에 없으므로 전체 범위를 그대로 보여 준다. */
  const scope =
    verdict.kind === 'comparable' && comparable.data ? comparable.data : data;
  const { icon: Icon, tone } =
    verdict.kind === 'comparable'
      ? DIRECTION_STYLE[verdict.comparison.direction]
      : DIRECTION_STYLE.incomparable;

  return (
    <div className="flex flex-col gap-3 border-t border-hairline pt-4">
      <p className="flex items-start gap-2 text-subheading text-balance break-keep">
        <Icon
          aria-hidden="true"
          className={cn('mt-0.5 size-5 shrink-0', tone)}
        />
        <span className="min-w-0">
          {verdict.kind === 'comparable'
            ? t.rich('comparison', {
                region,
                direction: verdict.comparison.direction,
                percent: verdict.comparison.percent,
                em: (chunks) => <span className={tone}>{chunks}</span>,
              })
            : t('incomparable', { region })}
        </span>
      </p>
      {verdict.kind === 'incomparable' && (
        <p className="text-caption text-text-secondary">
          {t('incomparableNote', { average: data.avgPrice })}
        </p>
      )}
      <RangeBar
        min={scope.minPrice}
        max={scope.maxPrice}
        average={data.avgPrice}
        value={price}
        valueLabel={t('valueLabel')}
        comparison={
          verdict.kind === 'comparable' ? verdict.comparison.direction : null
        }
        className="w-full"
      />
      <p className="text-caption text-text-tertiary">
        {t(scope === data ? 'basis' : 'comparableBasis', {
          region,
          count: scope.hospitalCount,
        })}
      </p>
    </div>
  );
}

export function RegionComparisonSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-3 border-t border-hairline pt-4"
    >
      <Skeleton className="my-0.5 h-6 w-64 max-w-full" />
      <Skeleton className="h-21 w-full" />
      <Skeleton className="h-4 w-48 max-w-full" />
    </div>
  );
}
