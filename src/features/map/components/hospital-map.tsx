'use client';

import { MapPinOff, Minus, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useEffectEvent, useState } from 'react';

import { Skeleton } from '@/components/ui/skeleton';
import type { LatLng } from '@/features/map/map-geo';
import { runCleanup } from '@/features/map/naver-sdk';
import { REDUCED_MOTION_QUERY } from '@/lib/motion/prefers-reduced-motion';
import { useMediaQuery } from '@/lib/use-media-query';
import { cn } from '@/lib/utils';

import type { MapMarker } from './marker-icon';
import { type MapSearchArea, useNaverMap } from './use-naver-map';
import { useNaverMarkers } from './use-naver-markers';
import { useNaverView } from './use-naver-view';

export type HospitalMapProps = {
  /** 다른 객체로 바뀔 때만 지도를 이 원에 맞춘다. */
  search: MapSearchArea;
  markers: MapMarker[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onMoveEnd: (center: LatLng) => void;
  userPosition?: LatLng | null;
  /** 오른쪽 아래 확대 버튼 위에 쌓을 조작(내 위치 등). */
  controls?: ReactNode;
  /** 지도를 못 불러왔을 때 안내 아래에 둘 행동(모바일 "목록 보기" 등). */
  fallbackAction?: ReactNode;
  showArea?: boolean;
  /** 마커가 아닌 지도 빈 곳을 눌렀을 때만 부른다. */
  onMapClick?: () => void;
  /** 시트가 지도 아래를 가리는 화면은 확대·내 위치 버튼 묶음을 위로 올린다. */
  controlsClassName?: string;
  /** 시트에 가려진 지도 아래쪽 비율(0~1)로, 고른 병원을 보이는 영역 가운데로 옮길 때 쓴다. */
  coveredBottomRatio?: number;
};

/** 지도 SDK(네이버 지도 v3)는 이 컴포넌트와 use-naver-* 훅 안에만 둔다. */
export function HospitalMap({
  search,
  markers,
  selectedId,
  onSelect,
  onMoveEnd,
  userPosition = null,
  controls,
  fallbackAction,
  showArea = true,
  onMapClick,
  controlsClassName = 'right-3 bottom-10',
  coveredBottomRatio,
}: HospitalMapProps) {
  const t = useTranslations('map.mapControls');
  const isReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const { handle, status } = useNaverMap(container, search);
  useNaverMarkers(handle, markers, selectedId, onSelect);
  useNaverView({
    handle,
    container,
    search,
    markers,
    selectedId,
    userPosition,
    onMoveEnd,
    isReducedMotion,
    showArea,
    coveredBottomRatio,
  });

  const handleMapClick = useEffectEvent(() => onMapClick?.());
  useEffect(() => {
    if (!handle) return;
    const listener = handle.api.Event.addListener(handle.map, 'click', () =>
      handleMapClick(),
    );
    return () => runCleanup(() => handle.api.Event.removeListener(listener));
  }, [handle]);

  if (status === 'unavailable') {
    return (
      <div
        role="status"
        className="flex size-full flex-col items-center justify-center gap-2 bg-surface px-6 text-center"
      >
        <MapPinOff aria-hidden="true" className="size-7 text-text-tertiary" />
        <p className="text-subheading">{t('unavailableTitle')}</p>
        <p className="text-body-sm text-text-secondary">
          {t('unavailableDescription')}
        </p>
        {fallbackAction && <div className="mt-2">{fallbackAction}</div>}
      </div>
    );
  }

  return (
    <div className="relative isolate size-full">
      <div
        ref={setContainer}
        role="region"
        aria-label={t('label')}
        className="size-full bg-surface-strong"
      />
      {status === 'loading' && (
        <Skeleton className="absolute inset-0 size-full rounded-none" />
      )}
      {handle && (
        <div
          className={cn(
            'absolute flex flex-col items-end gap-3',
            controlsClassName,
          )}
        >
          {controls}
          <div className="flex flex-col overflow-hidden rounded-lg bg-bg shadow-card">
            <button
              type="button"
              aria-label={t('zoomIn')}
              onClick={() =>
                handle.map.setZoom(handle.map.getZoom() + 1, !isReducedMotion)
              }
              className="flex size-11 items-center justify-center text-text-primary hover:bg-surface active:bg-surface-strong"
            >
              <Plus aria-hidden="true" className="size-5" />
            </button>
            <span aria-hidden="true" className="h-px bg-hairline" />
            <button
              type="button"
              aria-label={t('zoomOut')}
              onClick={() =>
                handle.map.setZoom(handle.map.getZoom() - 1, !isReducedMotion)
              }
              className="flex size-11 items-center justify-center text-text-primary hover:bg-surface active:bg-surface-strong"
            >
              <Minus aria-hidden="true" className="size-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
