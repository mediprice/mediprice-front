'use client';

import { useQuery } from '@tanstack/react-query';
import { LocateFixed, RotateCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { BottomSheet, type SheetSnap } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { LazyHospitalMap } from '@/features/map/components/lazy-hospital-map';
import { LocationConsentDialog } from '@/features/map/components/location-consent-dialog';
import { buildMapQuery, type MapParams } from '@/features/map/map-params';
import type { NearbySort } from '@/features/map/queries';
import { findHomeCategory, type HomeCategoryId } from '@/features/npay/catalog';
import { lastSegment } from '@/features/npay/item-name';
import { npayQueries } from '@/features/npay/queries';
import { cn } from '@/lib/utils';

import { baseCaptionKey } from './base-caption';
import { HospitalOfferings, HospitalPanelHeader } from './hospital-panel';
import { HospitalPeekCard } from './hospital-peek-card';
import { LocationNoticeBanner } from './location-notice-banner';
import { MapOverlayBar } from './map-overlay-bar';
import { NearbyHead, NearbyRows } from './nearby-sheet-list';
import { useMapSearch } from './use-map-search';
import { useMapSelection } from './use-map-selection';
import { useNearbyResults } from './use-nearby-results';

/**
 * 지도 탭. 처음부터 지도가 화면 전체이고, 내 위치(못 쓰면 시청·도청) 기준 반경 안의 가격 공개 병원을 핀으로 보여 준다.
 * 모바일은 지도 위 시트(목록 → 핀을 누르면 요약 카드 → 펼치면 받을 수 있는 것), 데스크톱은 같은 마크업을 왼쪽 패널 + 오른쪽 지도로 푼다.
 */
export function MapTabView({ initialParams }: { initialParams: MapParams }) {
  const t = useTranslations('map');
  const tField = useTranslations('home.categories');
  const router = useRouter();
  const item = initialParams.item;
  const [field, setField] = useState<HomeCategoryId | null>(
    initialParams.field ?? null,
  );
  const categoryCodes = field
    ? (findHomeCategory(field)?.categoryCodes ?? null)
    : null;
  const [sort, setSort] = useState<NearbySort>('distance');
  const [snap, setSnap] = useState<SheetSnap>('peek');
  const state = useMapSearch(initialParams);
  const { query, hospitals, markers } = useNearbyResults(state.search, item, {
    categoryCodes,
    sort,
  });
  const { selectedId, select, reset } = useMapSelection(
    initialParams.hospital ?? null,
  );
  const itemDetail = useQuery({
    ...npayQueries.detail(item ?? ''),
    enabled: item !== null,
  });
  const itemName = itemDetail.data ? lastSegment(itemDetail.data.name) : null;
  const selectedNearby = hospitals.find((h) => h.ykiho === selectedId);
  const total = query.data?.pages[0]?.totalElements ?? null;

  function changeField(next: HomeCategoryId | null) {
    setField(next);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set('field', next);
    else url.searchParams.delete('field');
    window.history.replaceState(window.history.state, '', url);
  }

  function clearItem() {
    const query = buildMapQuery({
      ...initialParams,
      item: null,
      back: null,
      hospital: null,
    });
    reset();
    router.replace(query ? `/map?${query}` : '/map');
  }

  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
  /** 목록에서 병원으로 들어갈 때의 스크롤과 누른 줄. 목록으로 돌아오면 그 자리와 포커스를 되살린다. */
  const listReturn = useRef<{ scrollTop: number; rowId: string } | null>(null);
  const previousId = useRef(selectedId);

  function choose(id: string | null) {
    if (id && !selectedId && scroller) {
      listReturn.current = { scrollTop: scroller.scrollTop, rowId: id };
    }
    select(id);
    setSnap('peek');
  }

  useEffect(() => {
    const previous = previousId.current;
    previousId.current = selectedId;
    if (previous === selectedId || !scroller) return;
    requestAnimationFrame(() => {
      if (selectedId) {
        scroller.scrollTo({ top: 0 });
        focusVisible('[data-hospital-title]');
        return;
      }
      const saved = listReturn.current;
      listReturn.current = null;
      if (!saved) return;
      scroller.scrollTo({ top: saved.scrollTop });
      focusVisible(`[data-row-id="${CSS.escape(saved.rowId)}"]`);
    });
  }, [selectedId, scroller]);

  const overlay = (
    <MapOverlayBar
      item={item}
      itemName={itemName}
      field={field}
      onFieldChange={changeField}
      onClearItem={clearItem}
      variant="floating"
      className="pointer-events-auto"
    />
  );

  const notice = state.notice && (
    <LocationNoticeBanner
      notice={state.notice}
      item={item}
      region={initialParams.region}
      back={initialParams.back ?? null}
      isRetrying={state.isLocating || state.isCheckingAccess}
      onRetry={state.requestLocation}
      onDismiss={state.dismissNotice}
    />
  );

  const map = (
    <div className="relative size-full">
      {state.search && (
        <LazyHospitalMap
          search={state.search}
          markers={markers}
          selectedId={selectedId}
          onSelect={(id) => choose(id)}
          onMapClick={() => {
            if (selectedId) choose(null);
          }}
          onMoveEnd={state.setMapCenter}
          userPosition={state.userPosition}
          controlsClassName="right-3 top-[calc(env(safe-area-inset-top,0px)+7.75rem)] lg:top-auto lg:bottom-10"
          controls={
            <Button
              variant="onTint"
              size="icon"
              aria-label={
                state.isLocating
                  ? t('actions.locating')
                  : t('actions.myLocation')
              }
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

  const listHead = (
    <NearbyHead
      total={total}
      shown={hospitals.length}
      isLoading={state.search === null || query.isPending}
      radius={state.radius}
      onRadiusChange={state.changeRadius}
      item={item}
      sort={sort}
      onSortChange={setSort}
      baseCaption={baseCaptionKey(state.source, initialParams.region)}
    />
  );

  const head = selectedId ? (
    <>
      <div className="lg:hidden">
        <HospitalPeekCard
          ykiho={selectedId}
          distanceMeters={selectedNearby?.distanceMeters ?? null}
          categoryCodes={categoryCodes}
          origin={state.userPosition}
          onClose={() => choose(null)}
          onExpand={() => setSnap('full')}
          isExpanded={snap !== 'peek'}
        />
      </div>
      <div className="max-lg:hidden">
        <HospitalPanelHeader
          ykiho={selectedId}
          distanceMeters={selectedNearby?.distanceMeters ?? null}
          origin={state.userPosition}
          onBack={() => choose(null)}
        />
      </div>
    </>
  ) : (
    <>
      <div className="pt-4 px-page pb-3 max-lg:hidden">
        <MapOverlayBar
          item={item}
          itemName={itemName}
          field={field}
          onFieldChange={changeField}
          onClearItem={clearItem}
          variant="panel"
        />
      </div>
      {notice && <div className="max-lg:hidden">{notice}</div>}
      {listHead}
    </>
  );

  return (
    <>
      <BottomSheet
        label={t('tab.listLabel')}
        snap={snap}
        onSnapChange={setSnap}
        scrollRef={setScroller}
        bottomInset="tab-bar"
        header={head}
        map={map}
        className="lg:grid lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,30rem)_minmax(0,1fr)]"
        classNames={{
          map: 'lg:relative lg:inset-auto lg:col-start-2 lg:row-start-1',
          section:
            'lg:static lg:col-start-1 lg:row-start-1 lg:min-h-0 lg:rounded-none lg:border-r lg:border-hairline lg:shadow-none',
          head: 'lg:touch-auto lg:select-auto',
          handle: 'lg:hidden',
          scroller: 'lg:overflow-y-auto',
          inset: 'lg:hidden',
        }}
      >
        <div className={cn(selectedId && 'max-lg:pt-1')}>
          {selectedId ? (
            <HospitalOfferings
              key={selectedId}
              ykiho={selectedId}
              categoryCodes={categoryCodes}
              fieldName={field ? tField(field) : null}
              onOpenItem={() => scroller?.scrollTo({ top: 0 })}
            />
          ) : (
            <>
              {/** 모바일은 숨김 높이가 짧게 남도록 위치 안내를 머리가 아닌 목록 위에 둔다. */}
              {notice && <div className="lg:hidden">{notice}</div>}
              <NearbyRows
                query={query}
                hospitals={hospitals}
                item={item}
                hasField={field !== null}
                selectedId={selectedId}
                onSelect={(id) => choose(id)}
                radius={state.radius}
                onRadiusChange={state.changeRadius}
              />
            </>
          )}
        </div>
      </BottomSheet>
      <LocationConsentDialog
        open={state.consent.isOpen}
        onOpenChange={(open) => {
          if (!open) state.consent.close();
        }}
        onAgree={state.consent.agree}
        isSaving={state.consent.isSaving}
      />
    </>
  );
}

/** 같은 내용이 모바일·데스크톱용으로 둘 있을 때(하나는 숨김) 보이는 쪽에 포커스를 둔다. */
function focusVisible(selector: string) {
  const target = [...document.querySelectorAll<HTMLElement>(selector)].find(
    (element) => element.offsetParent !== null,
  );
  target?.focus({ preventScroll: true });
}
