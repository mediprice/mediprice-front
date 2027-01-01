'use client';

import { ChartLine } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';

import type { PriceTrendState } from '@/features/hospitals/use-item-prices';
import { useStickyError } from '@/features/hospitals/use-sticky-error';

import { SectionError } from './section-error';

/** 두 달 이상이면 차트 카드가 따로 떠서, 기록이 모자랄 때만 한 줄을 보여 준다. */
export function TrendNote({ trend }: { trend: PriceTrendState }) {
  const t = useTranslations('hospitals.detail.trend');
  const format = useFormatter();
  const failure = useStickyError(trend.error, trend.refetch);

  if (failure.error) {
    return (
      <SectionError
        error={failure.error}
        onRetry={() => void failure.retry()}
        isRetrying={failure.isRetrying}
      />
    );
  }
  if (trend.isPending || trend.summary.kind === 'trend') return null;

  const only = trend.summary.points.at(-1);
  return (
    <p className="flex items-start gap-1.5 text-caption text-text-secondary">
      <ChartLine aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {only
        ? t('onlyMonth', {
            month: format.dateTime(only.date, {
              year: 'numeric',
              month: 'long',
            }),
          })
        : t('none')}
    </p>
  );
}
