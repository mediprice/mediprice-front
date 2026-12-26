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
import { useWhenOnline } from '@/features/feedback/require-online';
import { RADIUS_OPTIONS, type RadiusOption } from '@/features/map/map-geo';
import type { NearbyHospital, NearbySort } from '@/features/map/queries';
import { useDistanceLabel } from '@/features/map/use-distance-label';
import { cn } from '@/lib/utils';

type NearbyPage = { content: NearbyHospital[] };
type NearbyQuery = UseInfiniteQueryResult<InfiniteData<NearbyPage>>;

/** 목록 시트의 머리: 몇 곳인지, 반경, (항목이 있으면) 정렬. 시트를 숨겨도 이 줄은 보인다. */
export function NearbyHead({
  count,
  hasMore,
  isLoading,
  radius,
  onRadiusChange,
  item,
  sort,
  onSortChange,
  baseCaption,
  isError,
  isRetrying,
  onRetry,
  className,
}: {
  /** 어디 기준인지 한 줄(map.tab.base). */
  baseCaption: string;
  /** 조회 실패. 시트를 숨겨도 보이는 머리에서 알리고 다시 시도하게 한다. */
  isError: boolean;
  isRetrying: boolean;
  onRetry: () => void;
  /** 정확한 중심에서 반경 안으로 거른 병원 수. 다음 페이지가 남았으면(hasMore) "N곳 이상"이다. */
  count: number;
  hasMore: boolean;
  isLoading: boolean;
  radius: RadiusOption;
  onRadiusChange: (radius: RadiusOption) => void;
  item: string | null;
  sort: NearbySort;
  onSortChange: (sort: NearbySort) => void;
  className?: string;
}) {
  const t = useTranslations('map.tab');
  const tActions = useTranslations('common.actions');
  return (
    <div className={cn('flex flex-col gap-2 px-page pb-3', className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 id="map-tab-list-title" className="text-subheading break-keep">
            {isError
              ? t('error')
              : isLoading
                ? t('headLoading')
                : t('headTitle', {
                    km: radius / 1000,
                    count,
                    more: hasMore ? 'yes' : 'no',
                  })}
          </h2>
          <p className="text-caption text-text-tertiary">{baseCaption}</p>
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
      {isError && (
        <Button
          variant="outline"
          size="md"
          className="self-start"
          isLoading={isRetrying}
          onClick={onRetry}
        >
          {tActions('retry')}
        </Button>
      )}
      {item && !isError && (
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
  /** 첫 조회 실패는 머리(NearbyHead)가 알리고 다시 시도하게 한다. '더 보기'만 실패했으면 본 목록은 그대로 둔다. */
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
      className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-xl px-2 py-3.5 text-left hover:bg-surface active:bg-surface aria-[current=true]:bg-primary-tint"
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
