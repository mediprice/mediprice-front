'use client';

import { LocateFixed, RotateCw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { LazyHospitalMap } from '@/features/map/components/lazy-hospital-map';
import type { MapMarker } from '@/features/map/components/marker-icon';

import type { useMapSearch } from './use-map-search';

export function MapPane({
  state,
  markers,
  selectedId,
  onChoose,
  overlay,
}: {
  state: ReturnType<typeof useMapSearch>;
  markers: MapMarker[];
  selectedId: string | null;
  onChoose: (id: string | null) => void;
  /** 모바일에서 지도 위에 띄우는 검색 조건 줄이다. */
  overlay: ReactNode;
}) {
  const t = useTranslations('map');
  const locateLabel = state.isLocating
    ? t('actions.locating')
    : state.locationHint === 'login'
      ? t('actions.myLocationLogin')
      : t('actions.myLocation');

  return (
    <div className="relative size-full bg-surface">
      {state.search && (
        <LazyHospitalMap
          search={state.search}
          markers={markers}
          selectedId={selectedId}
          onSelect={(id) => onChoose(id)}
          onMapClick={() => {
            if (selectedId) onChoose(null);
          }}
          onMoveEnd={state.setMapCenter}
          userPosition={state.userPosition}
          controlsClassName="right-3 top-[calc(env(safe-area-inset-top,0px)+7.75rem)] lg:top-auto lg:bottom-10"
          controls={
            <Button
              variant="onTint"
              size="icon"
              aria-label={locateLabel}
              title={locateLabel}
              isLoading={state.isLocating || state.isCheckingAccess}
              onClick={state.requestLocation}
              className="rounded-full shadow-float"
            >
              <LocateFixed aria-hidden="true" />
            </Button>
          }
        />
      )}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col gap-2 pt-[calc(env(safe-area-inset-top,0px)+0.75rem)] px-page lg:hidden">
        {overlay}
      </div>
      {state.canSearchHere && (
        <div className="pointer-events-none absolute inset-x-0 top-[calc(env(safe-area-inset-top,0px)+7.75rem)] flex justify-center px-3 lg:top-4">
          <Button
            variant="onTint"
            size="md"
            onClick={state.searchHere}
            className="pointer-events-auto rounded-full shadow-float"
          >
            <RotateCw aria-hidden="true" />
            {t('actions.searchHere')}
          </Button>
        </div>
      )}
    </div>
  );
}
