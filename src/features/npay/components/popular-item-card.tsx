'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { Skeleton } from '@/components/ui/skeleton';
import { npayQueries } from '@/features/npay/queries';
import { DEFAULT_REGION, sidoCodesOf } from '@/features/regions/service-region';

/** 홈 HTML은 HOME_REVALIDATE_SECONDS(10분)마다 다시 만들어지므로 넉넉히 잡아 하이드레이션 직후 다시 읽지 않게 한다. */
const PREFETCHED_STALE_MS = 60 * 60 * 1000;

/** 기본 지역(서울·경기) 평균 하나만 보여 주고, 범위·병원 수는 항목 화면에 둔다. */
export function PopularItemPrice({ code }: { code: string }) {
  const t = useTranslations('home.popular');
  const tRegion = useTranslations('common.region');
  const tPrice = useTranslations('common.price');
  const { data, isPending, isError } = useQuery({
    ...npayQueries.summaryIn(code, sidoCodesOf(DEFAULT_REGION)),
    staleTime: PREFETCHED_STALE_MS,
  });

  return (
    <span className="flex shrink-0 flex-col items-end gap-0.5 text-right">
      {isPending ? (
        <>
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-3.5 w-14" />
        </>
      ) : isError || data.avgPrice === null ? (
        <span className="text-caption text-text-tertiary">{t('error')}</span>
      ) : (
        <>
          <span className="text-label-bold tabular-nums">
            {tPrice('won', { amount: data.avgPrice })}
          </span>
          <span className="text-caption text-text-tertiary">
            {t('avgIn', { region: tRegion(DEFAULT_REGION) })}
          </span>
        </>
      )}
    </span>
  );
}
