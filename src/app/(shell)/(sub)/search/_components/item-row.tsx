import { useQuery } from '@tanstack/react-query';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Skeleton } from '@/components/ui/skeleton';
import { formatItemPath } from '@/features/npay/item-name';
import { npayQueries } from '@/features/npay/queries';
import {
  regionQuery,
  type ServiceRegion,
  sidoCodesOf,
} from '@/features/regions/service-region';
import type { ItemResult } from '@/features/search/queries';

/** 가격이 있는 항목 한 줄. 홈의 자주 찾는 항목 줄과 같은 문법이다(왼쪽 이름·병원 수, 오른쪽 평균 하나). 요약은 목록 조회 때 캐시에 채워져 있어 바로 보인다. */
export function ItemRow({
  item,
  region,
}: {
  item: ItemResult;
  region: ServiceRegion;
}) {
  const t = useTranslations('search.item');
  const tPrice = useTranslations('common.price');
  const tRegion = useTranslations('common.region');
  const summary = useQuery(
    npayQueries.summaryIn(item.code, sidoCodesOf(region)),
  );
  const average = summary.data?.avgPrice;

  return (
    <Link
      href={{ pathname: `/items/${item.code}`, query: regionQuery(region) }}
      className="-mx-2 flex min-h-18 items-center gap-3 rounded-xl px-2 py-3 hover:bg-surface active:bg-surface"
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-body font-semibold break-keep">
          {formatItemPath(item.name, item.mdivName)}
        </span>
        {summary.data ? (
          <span className="text-body-sm text-text-secondary tabular-nums">
            {tPrice('hospitals', { count: summary.data.hospitalCount })}
          </span>
        ) : summary.isError ? (
          <span className="text-body-sm text-text-tertiary">
            {t('priceError')}
          </span>
        ) : (
          <Skeleton className="my-0.5 h-4.75 w-20 lg:h-5" />
        )}
      </span>
      {summary.isPending ? (
        <ItemPriceSkeleton />
      ) : (
        average != null && (
          <span className="flex shrink-0 flex-col items-end gap-0.5 text-right">
            <span className="text-label-bold tabular-nums">
              {tPrice('won', { amount: average })}
            </span>
            <span className="text-caption text-text-tertiary">
              {t('avgIn', { region: tRegion(region) })}
            </span>
          </span>
        )
      )}
      <ChevronRight
        aria-hidden="true"
        className="size-5 shrink-0 text-text-tertiary"
      />
    </Link>
  );
}

/** 오른쪽 가격 자리(금액 22px + 기준 19px). ListSkeleton도 같이 쓴다. */
export function ItemPriceSkeleton() {
  return (
    <span className="flex shrink-0 flex-col items-end gap-0.5">
      <Skeleton className="h-5.5 w-20 lg:h-6" />
      <Skeleton className="h-4.75 w-14 lg:h-5" />
    </span>
  );
}
