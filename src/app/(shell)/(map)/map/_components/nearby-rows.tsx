'use client';

import type {
  InfiniteData,
  UseInfiniteQueryResult,
} from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useWhenOnline } from '@/features/feedback/require-online';
import { RADIUS_OPTIONS, type RadiusOption } from '@/features/map/map-geo';
import type { NearbyHospital } from '@/features/map/queries';

import { NearbyRow } from './nearby-row';

type NearbyPage = { content: NearbyHospital[] };
type NearbyQuery = UseInfiniteQueryResult<InfiniteData<NearbyPage>>;

export function NearbyRows({
  query,
  hospitals,
  item,
  hasField,
  selectedId,
  onSelect,
  radius,
  onRadiusChange,
}: {
  query: NearbyQuery;
  hospitals: NearbyHospital[];
  item: string | null;
  hasField: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
  radius: RadiusOption;
  onRadiusChange: (radius: RadiusOption) => void;
}) {
  const t = useTranslations('map.tab');
  const tActions = useTranslations('common.actions');
  const whenOnline = useWhenOnline();
  const wider = RADIUS_OPTIONS.find((option) => option > radius);

  if (query.isPending) {
    return (
      <ul aria-hidden="true" className="divide-y divide-hairline px-page">
        {[0, 1, 2, 3].map((index) => (
          <li key={index} className="flex flex-col gap-1.5 py-4">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </li>
        ))}
      </ul>
    );
  }
  /** 첫 조회 실패는 머리(NearbyHead)가 알리고, '더 보기'만 실패했으면 본 목록은 그대로 둔다. */
  if (query.isError && !query.isFetchNextPageError) return null;
  if (hospitals.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3 py-6 px-page">
        <p className="text-body">{hasField ? t('emptyField') : t('empty')}</p>
        {wider !== undefined && (
          <Button
            variant="tint"
            size="md"
            onClick={() => onRadiusChange(wider)}
          >
            {t('widen', { km: wider / 1000 })}
          </Button>
        )}
      </div>
    );
  }
  return (
    <div className="flex flex-col pb-6">
      <ul
        aria-labelledby="map-tab-list-title"
        className="divide-y divide-hairline px-page"
      >
        {hospitals.map((hospital) => (
          <li key={hospital.ykiho}>
            <NearbyRow
              hospital={hospital}
              item={item}
              isSelected={hospital.ykiho === selectedId}
              onSelect={() => onSelect(hospital.ykiho)}
            />
          </li>
        ))}
      </ul>
      {query.hasNextPage && (
        <div className="flex flex-col gap-3 pt-3 px-page">
          {query.isFetchNextPageError && (
            <p role="alert" className="text-body-sm text-danger">
              {t('moreError')}
            </p>
          )}
          <Button
            variant="outline"
            size="md"
            className="w-full"
            isLoading={query.isFetchingNextPage}
            onClick={whenOnline(() => void query.fetchNextPage())}
          >
            {query.isFetchNextPageError ? tActions('retry') : t('more')}
          </Button>
        </div>
      )}
    </div>
  );
}
