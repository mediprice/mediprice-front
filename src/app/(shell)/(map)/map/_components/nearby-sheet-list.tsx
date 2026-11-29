'use client';

import type {
  InfiniteData,
  UseInfiniteQueryResult,
} from '@tanstack/react-query';
import { ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { RADIUS_OPTIONS, type RadiusOption } from '@/features/map/map-geo';
import type { NearbyHospital, NearbySort } from '@/features/map/queries';
import { useDistanceLabel } from '@/features/map/use-distance-label';
import { cn } from '@/lib/utils';

import type { BaseCaptionKey } from './base-caption';

type NearbyPage = { content: NearbyHospital[]; totalElements: number };
type NearbyQuery = UseInfiniteQueryResult<InfiniteData<NearbyPage>>;

/** 목록 시트의 머리: 몇 곳인지, 반경, (항목이 있으면) 정렬. 시트를 숨겨도 이 줄은 보인다. */
export function NearbyHead({
  total,
  shown,
  isLoading,
  radius,
  onRadiusChange,
  item,
  sort,
  onSortChange,
  baseCaption,
  className,
}: {
  /** 어디 기준인지 한 줄(map.tab.base). */
  baseCaption: BaseCaptionKey;
  total: number | null;
  shown: number;
  isLoading: boolean;
  radius: RadiusOption;
  onRadiusChange: (radius: RadiusOption) => void;
  item: string | null;
  sort: NearbySort;
  onSortChange: (sort: NearbySort) => void;
  className?: string;
}) {
  const t = useTranslations('map.tab');
  return (
    <div className={cn('flex flex-col gap-2 px-page pb-3', className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 id="map-tab-list-title" className="text-subheading break-keep">
            {isLoading || total === null
              ? t('headLoading')
              : t('headTitle', { km: radius / 1000, count: total })}
          </h2>
          <p className="text-caption text-text-tertiary">
            {t(`base.${baseCaption}`)}
            {total !== null && total > shown && (
              <> · {t('headShown', { total, shown })}</>
            )}
          </p>
        </div>
        <Select
          aria-label={t('radiusLabel')}
          value={String(radius)}
          onValueChange={(value) =>
            onRadiusChange(Number(value) as RadiusOption)
          }
          options={RADIUS_OPTIONS.map((value) => ({
            value: String(value),
            label: t('radius', { km: value / 1000 }),
          }))}
          className="min-h-10 w-24 shrink-0 text-label"
        />
      </div>
      {item && (
        <SegmentedControl
          name="map-tab-sort"
          aria-label={t('sortLabel')}
          value={sort}
          onValueChange={onSortChange}
          options={[
            { value: 'distance', label: t('sortDistance') },
            { value: 'price', label: t('sortPrice') },
          ]}
        />
      )}
    </div>
  );
}

/** 가까운 순 병원 줄. 누르면 지도에서 그 병원을 고른다. */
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
  if (query.isError) {
    return (
      <div className="flex flex-col items-start gap-3 py-6 px-page">
        <p className="text-body">{t('error')}</p>
        <Button
          variant="outline"
          size="md"
          isLoading={query.isFetching}
          onClick={() => void query.refetch()}
        >
          {tActions('retry')}
        </Button>
      </div>
    );
  }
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
        <div className="pt-3 px-page">
          <Button
            variant="outline"
            size="md"
            className="w-full"
            isLoading={query.isFetchingNextPage}
            onClick={() => void query.fetchNextPage()}
          >
            {t('more')}
          </Button>
        </div>
      )}
    </div>
  );
}

function NearbyRow({
  hospital,
  item,
  isSelected,
  onSelect,
}: {
  hospital: NearbyHospital;
  item: string | null;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const t = useTranslations('map.tab');
  const tPrice = useTranslations('common.price');
  const distance = useDistanceLabel(hospital.distanceMeters);
  return (
    <button
      type="button"
      aria-current={isSelected || undefined}
      data-row-id={hospital.ykiho}
      onClick={onSelect}
      className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-xl px-2 py-3.5 text-left hover:bg-surface aria-[current=true]:bg-primary-tint"
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-body font-semibold break-keep">
          {hospital.name}
        </span>
        <span className="text-body-sm text-text-secondary">
          {[hospital.className, distance].filter(Boolean).join(' · ')}
        </span>
        {!item && hospital.itemCount !== null && (
          <span className="text-caption text-text-tertiary">
            {t('itemCount', { count: hospital.itemCount })}
          </span>
        )}
      </span>
      {item && (
        <span className="shrink-0 text-label-bold tabular-nums">
          {hospital.minPrice === null
            ? tPrice('none')
            : tPrice('won', { amount: hospital.minPrice })}
        </span>
      )}
      <ChevronRight
        aria-hidden="true"
        className="size-5 shrink-0 text-text-tertiary"
        strokeWidth={1.75}
      />
    </button>
  );
}
