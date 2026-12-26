'use client';

import { Phone } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { type ReactNode, useMemo, useState } from 'react';

import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Skeleton } from '@/components/ui/skeleton';
import { DirectionsButton } from '@/features/hospitals/components/directions-button';
import { toTelHref } from '@/features/hospitals/detail-links';
import { hospitalHref } from '@/features/hospitals/hospital-href';
import { LazyHospitalMap } from '@/features/map/components/lazy-hospital-map';
import type { MapMarker } from '@/features/map/components/marker-icon';
import {
  defaultRadius,
  type LatLng,
  RADIUS_OPTIONS,
  type RadiusOption,
} from '@/features/map/map-geo';
import { formatPinPrice } from '@/features/map/pin-price';
import type { NearbyHospital, NearbySort } from '@/features/map/queries';
import { useDistanceLabel } from '@/features/map/use-distance-label';
import { useMediaQuery } from '@/lib/use-media-query';
import { cn } from '@/lib/utils';

import { useItemNearby } from './use-item-nearby';

function NearbyRow({
  hospital,
  code,
  origin,
  isSelected,
}: {
  hospital: NearbyHospital;
  code: string;
  origin: LatLng;
  isSelected: boolean;
}) {
  const t = useTranslations('items.nearby');
  const tPrice = useTranslations('common.price');
  const distance = useDistanceLabel(hospital.distanceMeters);
  const tel = toTelHref(hospital.phone);
  const position =
    hospital.latitude !== null && hospital.longitude !== null
      ? { lat: hospital.latitude, lng: hospital.longitude }
      : null;
  return (
    <article
      id={`nearby-${hospital.ykiho}`}
      className={cn(
        'grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 rounded-xl bg-bg px-4 py-3 shadow-card',
        isSelected && 'outline-2 outline-primary',
      )}
    >
      <div className="min-w-0">
        <h3 className="text-body font-semibold break-keep">{hospital.name}</h3>
        <p className="text-body-sm text-text-tertiary">
          {hospital.className
            ? t('classAndDistance', { className: hospital.className, distance })
            : distance}
        </p>
      </div>
      <p className="text-price-md tabular-nums">
        {hospital.minPrice === null
          ? tPrice('none')
          : tPrice('won', { amount: hospital.minPrice })}
      </p>
      <div className="col-span-2 mt-2 flex gap-2">
        <DirectionsButton
          name={hospital.name}
          query={hospital.address ?? hospital.name}
          position={position}
          origin={origin}
          className="flex-1"
        />
        {tel && (
          <Button asChild variant="outline" size="sm" className="flex-1">
            <a href={tel}>
              <Phone aria-hidden="true" />
              {t('call')}
              <span className="sr-only">{hospital.name}</span>
            </a>
          </Button>
        )}
        <Button asChild variant="neutral" size="sm" className="flex-1">
          <Link href={hospitalHref(hospital.ykiho, code)}>
            {t('detail')}
            <span className="sr-only">{hospital.name}</span>
          </Link>
        </Button>
      </div>
    </article>
  );
}

/** 내 위치 주변에서 이 항목 가격이 있는 병원. 모바일은 지도 위 끌어 올리는 목록, 데스크톱은 지도와 목록을 나란히 둔다. */
export function NearbyView({
  code,
  position,
  explanation,
  onShowRegional,
}: {
  code: string;
  position: LatLng;
  /** 시트를 올리면 맨 위에 보일 항목 설명(F5 머리와 같은 내용). */
  explanation?: ReactNode;
  onShowRegional: () => void;
}) {
  const t = useTranslations('items.nearby');
  const tActions = useTranslations('common.actions');
  const [sort, setSort] = useState<NearbySort>('distance');
  const [radius, setRadius] = useState<RadiusOption>(defaultRadius(true));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const isDesktop = useMediaQuery('(min-width: 64rem)');
  const { query, hospitals, search } = useItemNearby({
    code,
    position,
    radius,
    sort,
  });

  const markers = useMemo<MapMarker[]>(
    () =>
      hospitals.flatMap((hospital) =>
        hospital.latitude === null || hospital.longitude === null
          ? []
          : [
              {
                id: hospital.ykiho,
                position: { lat: hospital.latitude, lng: hospital.longitude },
                kind: hospital.minPrice === null ? 'noPrice' : 'price',
                label:
                  hospital.minPrice === null
                    ? t('noPricePin')
                    : formatPinPrice(hospital.minPrice),
              },
            ],
      ),
    [hospitals, t],
  );

  const select = (id: string) => {
    setSelectedId(id);
    document
      .getElementById(`nearby-${id}`)
      ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  const map = (
    <LazyHospitalMap
      search={search}
      markers={markers}
      selectedId={selectedId}
      onSelect={select}
      onMoveEnd={() => {}}
      userPosition={position}
    />
  );

  const controls = (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-subheading">
          {query.data
            ? t('titleWithCount', {
                count: hospitals.length,
                more: query.hasNextPage ? 'yes' : 'no',
              })
            : t('title')}
        </h2>
        <button
          type="button"
          onClick={onShowRegional}
          className="min-h-11 text-label text-primary-text hover:underline"
        >
          {t('showRegional')}
        </button>
      </div>
      <SegmentedControl
        name="item-nearby-sort"
        aria-label={t('sortLabel')}
        value={sort}
        onValueChange={setSort}
        options={[
          { value: 'distance', label: t('sortDistance') },
          { value: 'price', label: t('sortPrice') },
        ]}
      />
      <SegmentedControl
        name="item-nearby-radius"
        aria-label={t('radiusLabel')}
        value={String(radius)}
        onValueChange={(value) => setRadius(Number(value) as RadiusOption)}
        options={RADIUS_OPTIONS.map((value) => ({
          value: String(value),
          label: t('radius', { km: value / 1000 }),
        }))}
      />
    </div>
  );

  const wider = RADIUS_OPTIONS.find((value) => value > radius);
  const list = (
    <div className="flex flex-col gap-3">
      {explanation}
      {query.isPending ? (
        [0, 1, 2].map((index) => (
          <Skeleton key={index} className="h-32 w-full rounded-xl" />
        ))
      ) : query.isError && hospitals.length === 0 ? (
        <div
          role="alert"
          className="rounded-xl bg-bg px-4 py-6 text-center shadow-card"
        >
          <p className="text-body">{t('error')}</p>
          <Button
            variant="tint"
            size="md"
            className="mt-3"
            isLoading={query.isFetching}
            onClick={() => void query.refetch()}
          >
            {tActions('retry')}
          </Button>
        </div>
      ) : hospitals.length === 0 ? (
        <div className="rounded-xl bg-bg px-4 py-6 text-center shadow-card">
          <p className="text-body">{t('empty')}</p>
          {wider !== undefined && (
            <Button
              variant="tint"
              size="md"
              className="mt-3"
              onClick={() => setRadius(wider)}
            >
              {t('widen')}
            </Button>
          )}
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {hospitals.map((hospital) => (
              <li key={hospital.ykiho}>
                <NearbyRow
                  hospital={hospital}
                  code={code}
                  origin={position}
                  isSelected={hospital.ykiho === selectedId}
                />
              </li>
            ))}
          </ul>
          {query.hasNextPage && (
            <Button
              variant="neutral"
              size="md"
              isLoading={query.isFetchingNextPage}
              onClick={() => void query.fetchNextPage()}
            >
              {t('more')}
            </Button>
          )}
        </>
      )}
    </div>
  );

  if (!isDesktop) {
    return (
      <div className="flex h-[calc(100dvh-var(--spacing-top-bar))] flex-col">
        <BottomSheet
          map={map}
          header={<div className="px-page pb-3">{controls}</div>}
          label={t('title')}
        >
          <div className="px-page pb-6">{list}</div>
        </BottomSheet>
      </div>
    );
  }
  return (
    <div className="bg-bg">
      <div className="mx-auto grid max-w-page grid-cols-[minmax(0,1fr)_26rem] gap-6 px-8 py-8">
        <div className="sticky top-(--spacing-top-nav) h-[calc(100dvh-var(--spacing-top-nav)-4rem)] overflow-hidden rounded-xl shadow-card">
          {map}
        </div>
        <div className="flex flex-col gap-4">
          {controls}
          {list}
        </div>
      </div>
    </div>
  );
}
