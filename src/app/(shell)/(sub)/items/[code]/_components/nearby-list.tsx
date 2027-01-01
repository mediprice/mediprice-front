'use client';

import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useWhenOnline } from '@/features/feedback/require-online';
import type { LatLng } from '@/features/map/map-geo';
import type { NearbyHospital } from '@/features/map/queries';

import { NearbyRow } from './nearby-row';
import type { useItemNearby } from './use-item-nearby';

export function NearbyList({
  query,
  hospitals,
  code,
  origin,
  average,
  selectedId,
  note,
  onWiden,
}: {
  query: ReturnType<typeof useItemNearby>['query'];
  hospitals: readonly NearbyHospital[];
  code: string;
  origin: LatLng;
  average: number | null | undefined;
  selectedId: string | null;
  /** 목록 바로 위의 출처 한 문장. */
  note?: ReactNode;
  /** 더 넓은 반경이 남아 있을 때만 준다. */
  onWiden?: () => void;
}) {
  const t = useTranslations('items.nearby');
  const tList = useTranslations('items.list');
  const tActions = useTranslations('common.actions');
  const whenOnline = useWhenOnline();

  return (
    <div className="flex flex-col">
      {note}
      {query.isPending ? (
        <ul aria-busy="true" className="divide-y divide-hairline">
          {[0, 1, 2].map((index) => (
            <li key={index} className="flex flex-col gap-1.5 py-3.5">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="mt-1.5 h-9 w-44" />
            </li>
          ))}
        </ul>
      ) : query.isError && hospitals.length === 0 ? (
        <div role="alert" className="flex flex-col items-start gap-3 py-6">
          <p className="text-body">{t('error')}</p>
          <Button
            variant="tint"
            size="md"
            isLoading={query.isFetching}
            onClick={() => void query.refetch()}
          >
            {tActions('retry')}
          </Button>
        </div>
      ) : hospitals.length === 0 ? (
        <div className="flex flex-col items-start gap-3 py-6">
          <p className="text-body">{t('empty')}</p>
          {onWiden && (
            <Button variant="tint" size="md" onClick={onWiden}>
              {t('widen')}
            </Button>
          )}
        </div>
      ) : (
        <>
          <ul className="flex flex-col divide-y divide-hairline">
            {hospitals.map((hospital) => (
              <li key={hospital.ykiho}>
                <NearbyRow
                  hospital={hospital}
                  code={code}
                  origin={origin}
                  average={average}
                  isSelected={hospital.ykiho === selectedId}
                />
              </li>
            ))}
          </ul>
          {query.isFetchNextPageError && (
            <p role="alert" className="pt-3 text-body-sm text-danger">
              {tList('loadMoreError')}
            </p>
          )}
          {query.hasNextPage && (
            <Button
              variant="outline"
              size="md"
              className="mt-3"
              isLoading={query.isFetchingNextPage}
              onClick={whenOnline(
                () => void query.fetchNextPage({ cancelRefetch: false }),
              )}
            >
              {query.isFetchNextPageError ? tActions('retry') : t('more')}
            </Button>
          )}
        </>
      )}
    </div>
  );
}
