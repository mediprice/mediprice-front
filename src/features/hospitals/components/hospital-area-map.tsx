'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { areaViewRadius } from '@/features/hospitals/area-view';
import { LazyHospitalMap } from '@/features/map/components/lazy-hospital-map';
import type { MapMarker } from '@/features/map/components/marker-icon';
import type { LatLng } from '@/features/map/map-geo';
import { mapQueries } from '@/features/map/queries';
import type { PriceBand } from '@/features/npay/average-verdict';

import { DirectionsButton } from './directions-button';
import { NeighborPreview } from './neighbor-preview';

/** 같은 항목 가격이 있는 이웃을 찾는 반경(m)과 수다. */
const NEIGHBOR_RADIUS = 1000;
const NEIGHBOR_COUNT = 30;

/** 항목을 골라 왔으면 같은 항목 가격이 있는 주변 병원을 점으로 함께 보여 준다. */
export function HospitalAreaMap({
  ykiho,
  name,
  position,
  itemCode,
  band,
  directionsQuery,
}: {
  ykiho: string;
  name: string;
  position: LatLng;
  /** 길찾기가 앱을 못 열 때 웹 지도에서 찾을 검색어(주소 또는 이름). */
  directionsQuery: string;
  itemCode: string | null;
  band: PriceBand | null;
}) {
  const t = useTranslations('hospitals.detail.areaMap');
  const [previewId, setPreviewId] = useState<string | null>(null);
  /** 부모가 렌더마다 새 객체를 넘겨도 지도가 처음 범위로 돌아가지 않게 좌표 값으로 고정한다. */
  const { lat, lng } = position;
  const center = useMemo(() => ({ lat, lng }), [lat, lng]);
  const neighbors = useInfiniteQuery({
    ...mapQueries.nearby({
      lat,
      lng,
      radius: NEIGHBOR_RADIUS,
      npayCode: itemCode ?? undefined,
      band,
      size: NEIGHBOR_COUNT,
    }),
    enabled: itemCode !== null,
  });
  const neighborList = neighbors.data?.pages[0]?.content;
  const radius = areaViewRadius(neighborList, ykiho);
  const search = useMemo(() => ({ center, radius }), [center, radius]);
  const markers = useMemo<MapMarker[]>(() => {
    const others = (neighborList ?? []).flatMap((hospital) =>
      hospital.ykiho === ykiho ||
      hospital.latitude === null ||
      hospital.longitude === null
        ? []
        : [
            {
              id: hospital.ykiho,
              position: { lat: hospital.latitude, lng: hospital.longitude },
              kind: 'plain' as const,
              label:
                hospital.minPrice == null
                  ? hospital.name
                  : t('markerLabel', {
                      name: hospital.name,
                      amount: hospital.minPrice,
                    }),
            },
          ],
    );
    return [
      { id: ykiho, position: center, kind: 'plain', label: name },
      ...others,
    ];
  }, [neighborList, ykiho, center, name, t]);
  const preview =
    itemCode && previewId
      ? neighborList?.find((hospital) => hospital.ykiho === previewId)
      : undefined;
  const hasNeighbors = markers.length > 1;

  return (
    <div className="relative size-full">
      <LazyHospitalMap
        search={search}
        markers={markers}
        selectedId={ykiho}
        onSelect={(id) => setPreviewId(id === ykiho ? null : id)}
        onMoveEnd={() => {}}
        showArea={false}
        controls={
          <DirectionsButton
            name={name}
            query={directionsQuery}
            position={center}
            className="rounded-full shadow-float max-lg:hidden"
          />
        }
      />
      {preview && itemCode ? (
        <NeighborPreview
          hospital={preview}
          from={center}
          href={
            `/hospitals/${encodeURIComponent(preview.ykiho)}?${new URLSearchParams({ item: itemCode }).toString()}` as const
          }
          onClose={() => setPreviewId(null)}
        />
      ) : (
        hasNeighbors && (
          <p className="pointer-events-none absolute top-3 left-3 flex max-w-[calc(100%-1.5rem)] items-center gap-2 rounded-full bg-bg px-3 py-1.5 text-caption text-text-secondary shadow-card">
            <span
              aria-hidden="true"
              className="size-3 shrink-0 rounded-full border-2 border-bg bg-primary ring-1 ring-primary"
            />
            {t('legend')}
          </p>
        )
      )}
    </div>
  );
}
