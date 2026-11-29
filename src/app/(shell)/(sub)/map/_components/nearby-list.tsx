'use client';

import type {
  InfiniteData,
  UseInfiniteQueryResult,
} from '@tanstack/react-query';
import { CircleAlert, MapPinned } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { hospitalHref } from '@/features/hospitals/hospital-href';
import { NearbyHospitalCard } from '@/features/map/components/nearby-hospital-card';
import type { LatLng } from '@/features/map/map-geo';
import { RADIUS_OPTIONS, type RadiusOption } from '@/features/map/map-geo';
import type { NearbyHospital } from '@/features/map/queries';
import { DEFAULT_REGION } from '@/features/regions/service-region';
import { errorMessageKey } from '@/lib/api/error-message';
import { cn } from '@/lib/utils';

import type { itemListHref } from './item-list-href';

type NearbyPage = { content: NearbyHospital[]; totalElements: number };

export const hospitalCardId = (ykiho: string) => `map-hospital-${ykiho}`;

/** 지도에 있는 병원을 가까운 순으로 모두 보여 준다. 위치가 없는 병원도 여기에는 나온다. */
export function NearbyList({
  query,
  hospitals,
  item,
  radius,
  isSearching,
  selectedId,
  onShowOnMap,
  onRadiusChange,
  listHref,
  origin,
  className,
}: {
  query: UseInfiniteQueryResult<InfiniteData<NearbyPage>>;
  hospitals: NearbyHospital[];
  item: string | null;
  radius: RadiusOption;
  /** 첫 위치를 기다리는 중이라 아직 조회하지 않았다. */
  isSearching: boolean;
  selectedId: string | null;
  onShowOnMap: (id: string) => void;
  onRadiusChange: (radius: RadiusOption) => void;
  /** 항목으로 들어왔으면 그 항목의 지역 가격 목록. 주변에 없을 때 다른 지역 병원을 보러 간다. */
  listHref: ReturnType<typeof itemListHref> | null;
  /** 기기에서 잡은 내 위치. 카드의 길찾기 출발지로 넘긴다. */
  origin: LatLng | null;
  className?: string;
}) {
  const t = useTranslations('map.list');
  const tErrors = useTranslations('errors');
  const tActions = useTranslations('common.actions');
  const tRegion = useTranslations('common.region');
  const total = query.data?.pages[0]?.totalElements;
  const noPositionCount = hospitals.filter(
    (h) => h.latitude === null || h.longitude === null,
  ).length;
  const isLoading = isSearching || query.isPending;
  const wider = RADIUS_OPTIONS.find((option) => option > radius);

  return (
    <section
      aria-labelledby="map-list-title"
      className={cn(
        'bg-surface md:w-88 md:shrink-0 md:overflow-y-auto md:border-r md:border-hairline lg:w-100 xl:w-115',
        className,
      )}
    >
      <div className="flex flex-col gap-4 pt-5 px-page pb-section md:px-4 md:pb-8 lg:px-6">
        <div className="flex flex-col gap-1">
          <h2
            id="map-list-title"
            tabIndex={-1}
            className="text-subheading outline-none"
          >
            {isLoading || total === undefined
              ? t('titleLoading')
              : t('title', { count: total })}
          </h2>
          <p className="text-body-sm text-text-tertiary">
            {t('sortNote', { km: radius / 1000 })}
          </p>
          {item && (
            <p className="text-body-sm text-text-tertiary">
              {t('priceNote', { region: tRegion(DEFAULT_REGION) })}
            </p>
          )}
          {noPositionCount > 0 && (
            <p className="text-body-sm text-text-secondary">
              {t('noPosition', { count: noPositionCount })}
            </p>
          )}
        </div>

        {isLoading ? (
          <ul aria-hidden="true" className="flex flex-col gap-3">
            {[0, 1, 2].map((index) => (
              <li
                key={index}
                className="flex flex-col gap-2 rounded-xl bg-bg p-4 shadow-card"
              >
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-56" />
                <Skeleton className="h-9 w-32" />
              </li>
            ))}
          </ul>
        ) : query.isError ? (
          <EmptyState
            icon={<CircleAlert />}
            title={tErrors(errorMessageKey(query.error))}
            className="rounded-xl bg-bg"
            action={
              <Button
                variant="tint"
                size="md"
                onClick={() => void query.refetch()}
              >
                {tActions('retry')}
              </Button>
            }
          />
        ) : hospitals.length === 0 ? (
          <EmptyState
            icon={<MapPinned />}
            title={item ? t('emptyItemTitle') : t('emptyTitle')}
            description={
              wider
                ? t('emptyDescription')
                : t(
                    listHref
                      ? 'emptyMaxItemDescription'
                      : 'emptyMaxDescription',
                    {
                      km: radius / 1000,
                    },
                  )
            }
            className="rounded-xl bg-bg"
            action={
              (wider || listHref) && (
                <>
                  {wider && (
                    <Button
                      variant="tint"
                      size="md"
                      onClick={() => onRadiusChange(wider)}
                    >
                      {t('widen', { km: wider / 1000 })}
                    </Button>
                  )}
                  {listHref && (
                    <Button
                      asChild
                      variant={wider ? 'ghost' : 'tint'}
                      size="md"
                    >
                      <Link href={listHref}>{t('openPriceList')}</Link>
                    </Button>
                  )}
                </>
              )
            }
          />
        ) : (
          <>
            <ul className="flex flex-col gap-3">
              {hospitals.map((hospital) => (
                <li
                  key={hospital.ykiho}
                  id={hospitalCardId(hospital.ykiho)}
                  className="scroll-my-3"
                >
                  <NearbyHospitalCard
                    hospital={hospital}
                    href={hospitalHref(hospital.ykiho, item)}
                    hasItem={item !== null}
                    isSelected={hospital.ykiho === selectedId}
                    onShowOnMap={() => onShowOnMap(hospital.ykiho)}
                    origin={origin}
                  />
                </li>
              ))}
            </ul>
            <div className="flex flex-col items-center gap-3">
              {total !== undefined && total > hospitals.length && (
                <p className="text-caption text-text-tertiary tabular-nums">
                  {t('progress', { total, shown: hospitals.length })}
                </p>
              )}
              {query.isFetchNextPageError && (
                <p role="alert" className="text-body-sm text-danger">
                  {t('loadMoreError')}
                </p>
              )}
              {query.hasNextPage && (
                <Button
                  variant="outline"
                  size="md"
                  isLoading={query.isFetchingNextPage}
                  onClick={() => void query.fetchNextPage()}
                >
                  {tActions('more')}
                </Button>
              )}
            </div>
          </>
        )}
        <p role="status" className="sr-only">
          {!isLoading && total !== undefined
            ? t('results', { count: total })
            : ''}
        </p>
      </div>
    </section>
  );
}
