'use client';

import { useQuery } from '@tanstack/react-query';
import { Phone } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';

import {
  BottomSheet,
  HALF_RATIO,
  type SheetSnap,
} from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { CompareToggle } from '@/features/comparison/components/compare-toggle';
import { useWhenOnline } from '@/features/feedback/require-online';
import { DirectionsButton } from '@/features/hospitals/components/directions-button';
import { toTelHref } from '@/features/hospitals/detail-links';
import { hospitalHref } from '@/features/hospitals/hospital-href';
import { LazyHospitalMap } from '@/features/map/components/lazy-hospital-map';
import type { MapMarker } from '@/features/map/components/marker-icon';
import {
  type LatLng,
  RADIUS_OPTIONS,
  type RadiusOption,
} from '@/features/map/map-geo';
import { formatPinPrice } from '@/features/map/pin-price';
import type { NearbyHospital } from '@/features/map/queries';
import { useDistanceLabel } from '@/features/map/use-distance-label';
import { AverageTag } from '@/features/npay/components/average-tag';
import { formatItemPath } from '@/features/npay/item-name';
import { npayQueries } from '@/features/npay/queries';
import { useMediaQuery } from '@/lib/use-media-query';

import {
  type NearbyOptions,
  readNearbyOptions,
  writeNearbyOptions,
} from './item-view';
import { useItemNearby } from './use-item-nearby';

/** 병원 상세를 보고 돌아왔을 때 시트 높이와 목록 스크롤을 되살린다(이 탭에서 화면을 오가는 동안만 기억한다). */
let remembered: { code: string; snap: SheetSnap; scrollTop: number } | null =
  null;

function rememberScroll(event: Event) {
  if (remembered && event.currentTarget instanceof HTMLElement) {
    remembered.scrollTop = event.currentTarget.scrollTop;
  }
}

/** 지역 가격 줄과 같은 평평한 3줄: 이름|가격, 종별·거리|평균 꼬리표, 길찾기·전화·비교. 줄 전체는 병원 화면 링크다. */
function NearbyRow({
  hospital,
  code,
  origin,
  average,
  isSelected,
}: {
  hospital: NearbyHospital;
  code: string;
  origin: LatLng;
  average: number | null | undefined;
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
      data-selected={isSelected || undefined}
      className="relative -mx-2 flex flex-col gap-0.5 rounded-xl px-2 py-3.5 hover:bg-surface has-[a:active]:bg-surface data-selected:bg-primary-tint"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 text-body font-semibold wrap-break-word break-keep">
          <Link
            href={hospitalHref(hospital.ykiho, code)}
            className="rounded-sm after:absolute after:inset-0 after:rounded-xl"
          >
            {hospital.name}
          </Link>
        </h3>
        {hospital.minPrice === null ? (
          <p className="shrink-0 text-body-sm text-text-tertiary">
            {tPrice('none')}
          </p>
        ) : (
          <p className="shrink-0 text-price-md">
            {tPrice('won', { amount: hospital.minPrice })}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
        <p className="text-body-sm text-text-secondary">
          {hospital.className
            ? t('classAndDistance', { className: hospital.className, distance })
            : distance}
        </p>
        {hospital.minPrice !== null && (
          <AverageTag price={hospital.minPrice} average={average} />
        )}
      </div>
      {/** 버튼 사이 틈을 눌러도 줄 링크로 넘어가지 않게 묶음째 링크 위에 올린다. */}
      <div className="relative z-10 mt-2 flex flex-wrap items-center gap-2">
        <DirectionsButton
          name={hospital.name}
          query={hospital.address ?? hospital.name}
          position={position}
          origin={origin}
        />
        {tel && (
          <Button asChild variant="outline" size="sm" className="z-10">
            <a href={tel}>
              <Phone aria-hidden="true" />
              {t('call')}
              <span className="sr-only">{hospital.name}</span>
            </a>
          </Button>
        )}
        <CompareToggle
          ykiho={hospital.ykiho}
          name={hospital.name}
          itemCode={code}
          className="ml-auto min-w-[5.75rem]"
        />
      </div>
    </article>
  );
}

/** 내 위치 주변에서 이 항목 가격이 있는 병원. 모바일은 지도 위 끌어 올리는 목록, 데스크톱은 지도와 목록을 나란히 둔다. */
export function NearbyView({
  code,
  position,
  explanation,
  note,
  onShowRegional,
}: {
  code: string;
  position: LatLng;
  /** 항목 머리(제목·분류·공유). 데스크톱은 목록 위, 모바일은 병원 줄을 가리지 않게 목록 아래에 둔다. */
  explanation?: ReactNode;
  /** 목록 바로 위의 출처 한 문장. */
  note?: ReactNode;
  onShowRegional: () => void;
}) {
  const t = useTranslations('items.nearby');
  const tList = useTranslations('items.list');
  const tActions = useTranslations('common.actions');
  const whenOnline = useWhenOnline();
  const { sort, radius } = readNearbyOptions(useSearchParams());
  /** 정렬·반경은 주소에 둬서 상세를 보고 돌아와도 남는다. 서버 화면을 다시 부르지 않게 history로만 고친다. */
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
  const [snap, setSnap] = useState<SheetSnap>(() =>
    remembered?.code === code ? remembered.snap : 'peek',
  );
  const scroller = useRef<HTMLDivElement | null>(null);
  const isDesktop = useMediaQuery('(min-width: 64rem)');
  const item = useQuery(npayQueries.detail(code));
  const { query, hospitals, search, average } = useItemNearby({
    code,
    position,
    radius,
    sort,
  });

  useEffect(() => {
    remembered = {
      code,
      snap,
      scrollTop: remembered?.code === code ? remembered.scrollTop : 0,
    };
  }, [code, snap]);
  const hasRows = hospitals.length > 0;
  useEffect(() => {
    if (hasRows && scroller.current && remembered?.code === code) {
      scroller.current.scrollTop = remembered.scrollTop;
    }
  }, [hasRows, code]);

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

  /** 핀을 누르면 그 병원 줄을 보인다. 모바일은 시트를 반 높이로 열고 시트 안에서만 민다(scrollIntoView는 페이지까지 민다). */
  const select = (id: string) => {
    setSelectedId(id);
    const row = document.getElementById(`nearby-${id}`);
    if (!row) return;
    if (isDesktop) {
      row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return;
    }
    if (snap === 'peek') setSnap('half');
    const list = scroller.current;
    if (list) {
      list.scrollTop +=
        row.getBoundingClientRect().top - list.getBoundingClientRect().top;
    }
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
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          {item.data && (
            <p className="truncate text-caption text-text-secondary lg:hidden">
              {formatItemPath(item.data.name, item.data.mdivName)}
            </p>
          )}
          <h2 className="text-heading break-keep">
            {query.data
              ? t('titleWithCount', {
                  count: hospitals.length,
                  more: query.hasNextPage ? 'yes' : 'no',
                })
              : t('title')}
          </h2>
        </div>
        <button
          type="button"
          onClick={onShowRegional}
          className="min-h-11 shrink-0 rounded-sm text-label text-primary-text hover:underline"
        >
          {t('showRegional')}
        </button>
      </div>
      <div className="flex items-center gap-2">
        <SegmentedControl
          name="item-nearby-sort"
          aria-label={t('sortLabel')}
          value={sort}
          onValueChange={(value) => setOptions({ sort: value })}
          options={[
            { value: 'distance', label: t('sortDistance') },
            { value: 'price', label: t('sortPrice') },
          ]}
          className="min-w-0 flex-1"
        />
        <Select
          aria-label={t('radiusLabel')}
          value={String(radius)}
          onValueChange={(value) =>
            setOptions({ radius: Number(value) as RadiusOption })
          }
          options={RADIUS_OPTIONS.map((value) => ({
            value: String(value),
            label: t('radius', { km: value / 1000 }),
          }))}
          className="min-h-10 w-24 shrink-0 text-label"
        />
      </div>
    </div>
  );

  const wider = RADIUS_OPTIONS.find((value) => value > radius);
  const list = (
    <div className="flex flex-col">
      {/** 데스크톱은 위의 항목 머리가 같은 문장을 이미 보인다. */}
      {!isDesktop && note}
      {query.isPending ? (
        <ul aria-busy="true" className="divide-y divide-hairline">
          {[0, 1, 2].map((index) => (
            <li key={index} className="flex flex-col gap-1.5 py-3.5">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="mt-1.5 h-9 w-44" />
            </li>
          ))}
        </ul>
      ) : query.isError && hospitals.length === 0 ? (
        <div role="alert" className="flex flex-col items-start gap-3 py-6">
          <p className="text-body">{t('error')}</p>
          <Button
            variant="tint"
            size="md"
            isLoading={query.isFetching}
            onClick={() => void query.refetch()}
          >
            {tActions('retry')}
          </Button>
        </div>
      ) : hospitals.length === 0 ? (
        <div className="flex flex-col items-start gap-3 py-6">
          <p className="text-body">{t('empty')}</p>
          {wider !== undefined && (
            <Button
              variant="tint"
              size="md"
              onClick={() => setOptions({ radius: wider })}
            >
              {t('widen')}
            </Button>
          )}
        </div>
      ) : (
        <>
          <ul className="flex flex-col divide-y divide-hairline">
            {hospitals.map((hospital) => (
              <li key={hospital.ykiho}>
                <NearbyRow
                  hospital={hospital}
                  code={code}
                  origin={position}
                  average={average}
                  isSelected={hospital.ykiho === selectedId}
                />
              </li>
            ))}
          </ul>
          {query.isFetchNextPageError && (
            <p role="alert" className="pt-3 text-body-sm text-danger">
              {tList('loadMoreError')}
            </p>
          )}
          {query.hasNextPage && (
            <Button
              variant="outline"
              size="md"
              className="mt-3"
              isLoading={query.isFetchingNextPage}
              onClick={whenOnline(
                () => void query.fetchNextPage({ cancelRefetch: false }),
              )}
            >
              {query.isFetchNextPageError ? tActions('retry') : t('more')}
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
          snap={snap}
          onSnapChange={setSnap}
          scrollRef={(element) => {
            scroller.current = element;
            element?.addEventListener('scroll', rememberScroll, {
              passive: true,
            });
          }}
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
