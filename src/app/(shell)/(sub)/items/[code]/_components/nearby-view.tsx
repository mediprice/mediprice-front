'use client';

import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { type ReactNode, useMemo, useState } from 'react';

import { BottomSheet, HALF_RATIO } from '@/components/ui/bottom-sheet';
import { LazyHospitalMap } from '@/features/map/components/lazy-hospital-map';
import type { MapMarker } from '@/features/map/components/marker-icon';
import { type LatLng, RADIUS_OPTIONS } from '@/features/map/map-geo';
import { formatPinPrice } from '@/features/map/pin-price';
import { formatItemPath } from '@/features/npay/item-name';
import { npayQueries } from '@/features/npay/queries';
import { useMediaQuery } from '@/lib/use-media-query';

import {
  type NearbyOptions,
  readNearbyOptions,
  writeNearbyOptions,
} from './item-view';
import { NearbyControls } from './nearby-controls';
import { NearbyList } from './nearby-list';
import { useItemNearby } from './use-item-nearby';
import { useNearbySheet } from './use-nearby-sheet';

export function NearbyView({
  code,
  position,
  explanation,
  note,
  onShowRegional,
}: {
  code: string;
  position: LatLng;
  /** 항목 머리이며, 모바일은 병원 줄을 가리지 않게 목록 아래에 둔다. */
  explanation?: ReactNode;
  /** 목록 바로 위의 출처 한 문장. */
  note?: ReactNode;
  onShowRegional: () => void;
}) {
  const t = useTranslations('items.nearby');
  const { sort, radius } = readNearbyOptions(useSearchParams());
  /** 정렬·반경은 서버 화면을 다시 부르지 않게 history로만 주소를 고친다. */
  const setOptions = (next: Partial<NearbyOptions>) => {
    const query = writeNearbyOptions(window.location.search, {
      sort,
      radius,
      ...next,
    });
    window.history.replaceState(
      null,
      '',
      query ? `${window.location.pathname}?${query}` : window.location.pathname,
    );
  };
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const isDesktop = useMediaQuery('(min-width: 64rem)');
  const item = useQuery(npayQueries.detail(code));
  const { query, hospitals, search, average } = useItemNearby({
    code,
    position,
    radius,
    sort,
  });

  const { snap, setSnap, scrollRef, scrollToRow } = useNearbySheet(
    code,
    hospitals.length > 0,
  );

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

  /** scrollIntoView는 페이지까지 밀므로 모바일은 시트를 반 높이로 열고 시트 안에서만 민다. */
  const select = (id: string) => {
    setSelectedId(id);
    const row = document.getElementById(`nearby-${id}`);
    if (!row) return;
    if (isDesktop) {
      row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return;
    }
    if (snap === 'peek') setSnap('half');
    scrollToRow(row);
  };

  const map = (
    <LazyHospitalMap
      search={search}
      markers={markers}
      selectedId={selectedId}
      onSelect={select}
      onMoveEnd={() => {}}
      userPosition={position}
      coveredBottomRatio={!isDesktop && snap === 'half' ? HALF_RATIO : 0}
    />
  );

  const controls = (
    <NearbyControls
      itemPath={item.data && formatItemPath(item.data.name, item.data.mdivName)}
      title={
        query.data
          ? t('titleWithCount', {
              count: hospitals.length,
              more: query.hasNextPage ? 'yes' : 'no',
            })
          : t('title')
      }
      sort={sort}
      radius={radius}
      onChange={setOptions}
      onShowRegional={onShowRegional}
    />
  );

  const wider = RADIUS_OPTIONS.find((value) => value > radius);
  const list = (
    <NearbyList
      query={query}
      hospitals={hospitals}
      code={code}
      origin={position}
      average={average}
      selectedId={selectedId}
      /** 데스크톱은 위의 항목 머리가 같은 문장을 이미 보인다. */
      note={isDesktop ? undefined : note}
      onWiden={
        wider === undefined ? undefined : () => setOptions({ radius: wider })
      }
    />
  );

  if (!isDesktop) {
    return (
      <div className="flex h-[calc(100dvh-var(--spacing-top-bar))] flex-col">
        <BottomSheet
          map={map}
          header={<div className="px-page pb-3">{controls}</div>}
          label={t('title')}
          snap={snap}
          onSnapChange={setSnap}
          scrollRef={scrollRef}
        >
          <div className="px-page pb-6">
            {list}
            {explanation && (
              <div className="mt-4 border-t border-hairline pt-5">
                {explanation}
              </div>
            )}
          </div>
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
          {explanation}
          {controls}
          {list}
        </div>
      </div>
    </div>
  );
}
