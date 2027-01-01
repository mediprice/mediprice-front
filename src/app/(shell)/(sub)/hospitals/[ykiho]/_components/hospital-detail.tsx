'use client';

import { usePrefetchInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { PageContainer } from '@/components/layout/page-container';
import { SiteFooter } from '@/components/layout/site-footer';
import { BottomSheet, type SheetSnap } from '@/components/ui/bottom-sheet';
import { useRecordView } from '@/features/history/use-record-view';
import { HospitalAreaMap } from '@/features/hospitals/components/hospital-area-map';
import { SelectedItemCard } from '@/features/hospitals/components/selected-item-card';
import type { VariantSelection } from '@/features/hospitals/detail-links';
import {
  pickVariantRow,
  priceRowName,
} from '@/features/hospitals/price-groups';
import { hospitalQueries } from '@/features/hospitals/queries';
import {
  useItemPrices,
  usePriceTrend,
  useRegionSummary,
} from '@/features/hospitals/use-item-prices';
import { useStickyError } from '@/features/hospitals/use-sticky-error';
import { comparableBand } from '@/features/npay/average-verdict';
import { npayQueries } from '@/features/npay/queries';
import { FooterSettings } from '@/features/onboarding/components/footer-settings';
import {
  DEFAULT_REGION,
  parseServiceRegion,
} from '@/features/regions/service-region';

import { DetailSkeleton } from './detail-skeleton';
import { HospitalActionBar } from './hospital-action-bar';
import { HospitalHeader } from './hospital-header';
import { HospitalLoadError } from './hospital-load-error';
import { HospitalSheetTitle } from './hospital-sheet-title';
import { LocationSection } from './location-section';
import { OperatingSection } from './operating-section';
import { PriceList } from './price-list';
import { PriceTrend } from './price-trend';
import { ReviewSection } from './review-section';
import { scrollWithin, SectionNav } from './section-nav';
import { useItemSelection } from './use-item-selection';

export function HospitalDetail({
  ykiho,
  initialItem,
  initialVariant,
  back,
}: {
  ykiho: string;
  initialItem: string | null;
  /** 항목 가격 목록의 행이 보여 준 세부 항목이라, 카드가 먼저 골라 목록과 같은 가격을 보여 준다. */
  initialVariant: VariantSelection | null;
  /** 항목 가격 화면의 검증된 검색 조건이며, 처음 들어온 항목으로 돌아갈 때만 붙인다. */
  back: string | null;
}) {
  /** 모바일 시트의 스크롤 영역이며, 구역 탭이 이 안의 스크롤을 따라간다. */
  const [scrollRoot, setScrollRoot] = useState<HTMLDivElement | null>(null);
  const selection = useItemSelection({
    initialItem,
    initialVariant,
    scrollRoot,
  });
  const { item, variant } = selection;
  /** 가격이 이 화면의 본론이라 시트를 다 편 채로 연다. */
  const [snap, setSnap] = useState<SheetSnap>('full');
  const detail = useQuery(hospitalQueries.detail(ykiho));
  useRecordView(hospitalQueries.detail(ykiho));
  /** 선택 항목의 상세도 서버가 채우므로, 로그인했으면 항목도 최근 본 기록에 남긴다. */
  useRecordView(npayQueries.detail(item ?? ''), item != null);
  /** PriceList의 첫 조건과 같은 키로 첫 페이지를 미리 받되, 구독하지 않아 이 화면은 다시 그려지지 않는다. */
  usePrefetchInfiniteQuery(hospitalQueries.priceList(ykiho, {}));
  const prices = useItemPrices(ykiho, item);
  const activeRow = prices.rows
    ? pickVariantRow(prices.rows, variant)
    : undefined;
  const activeVariant = activeRow ? priceRowName(activeRow) : null;
  const trend = usePriceTrend(ykiho, item, activeVariant);
  /** 목록에서 왔으면 목록의 지역 평균과 견줘 행의 꼬리표와 같은 숫자를 말한다. */
  const region =
    item != null && item === initialItem && back
      ? parseServiceRegion(new URLSearchParams(back).get('region'))
      : DEFAULT_REGION;
  const summary = useRegionSummary(item, region);
  const isCardLoading =
    item != null &&
    !prices.error &&
    (prices.isPending || (trend.isPending && !trend.error));
  /** 처음 들어올 때만 선택 카드가 다 채워진 뒤 아래 구역을 그려, 카드가 자라며 화면 안의 내용을 밀지 않게 한다. */
  const [hasSettled, setHasSettled] = useState(initialItem == null);
  if (!hasSettled && detail.data && !isCardLoading) setHasSettled(true);
  /** 들어올 때 고른 항목만 목록 맨 위에 올려 두고, 그 순서를 끝까지 지켜 목록에서 고를 때 행이 움직이지 않게 한다. */
  const [pinned, setPinned] = useState<{
    npayCode: string;
    rows: NonNullable<typeof prices.rows>;
  } | null>(null);
  if (!pinned && initialItem && item === initialItem && prices.rows) {
    setPinned({ npayCode: initialItem, rows: prices.rows });
  }

  /** 반만 열린 채 브라우저가 스크롤하면 구역이 잘려 보여, 구역 주소(#reviews 등)로 오면 시트를 다 편 뒤 간다. */
  useEffect(() => {
    const id = window.location.hash.slice(1);
    const target = id && hasSettled ? document.getElementById(id) : null;
    if (!scrollRoot || !target) return;
    /** 데스크톱(창 스크롤)은 브라우저가 이미 그 구역으로 옮겼다. */
    if (getComputedStyle(scrollRoot).overflowY === 'visible') return;
    const frame = requestAnimationFrame(() => {
      setSnap('full');
      window.scrollTo({ top: 0 });
      scrollWithin(scrollRoot, target, 'start');
    });
    return () => cancelAnimationFrame(frame);
  }, [scrollRoot, hasSettled]);

  const failure = useStickyError(detail.error, () => detail.refetch());
  if (failure.error) {
    return (
      <HospitalLoadError
        error={failure.error}
        isRetrying={failure.isRetrying}
        onRetry={() => void failure.retry()}
      />
    );
  }

  const hospital = detail.data;
  if (!hospital || (!hasSettled && prices.isNamePending)) {
    return <DetailSkeleton />;
  }
  const itemHref =
    item && item === initialItem && back
      ? (`/items/${item}?${back}` as const)
      : item
        ? (`/items/${item}` as const)
        : null;
  const itemCrumb =
    itemHref && prices.displayName
      ? { href: itemHref, name: prices.displayName }
      : null;
  const sections = (
    <>
      {item && (
        <div className="flex flex-col gap-4">
          <SelectedItemCard
            item={item}
            prices={prices}
            trend={trend}
            summary={summary}
            region={region}
            activeRow={activeRow}
            expectedRows={selection.expectedRows}
            onVariantChange={selection.changeVariant}
            onClear={selection.clear}
            onBackToList={selection.backToList}
          />
          {trend.summary.kind === 'trend' && (
            <PriceTrend
              summary={trend.summary}
              name={activeVariant ?? prices.displayName ?? item}
            />
          )}
        </div>
      )}
      {hasSettled && (
        <>
          <SectionNav scrollRoot={scrollRoot} />
          <PriceList
            ykiho={ykiho}
            selectedItem={item}
            pinned={pinned}
            onSelect={selection.selectItem}
          />
          <OperatingSection hospital={hospital} />
          <LocationSection hospital={hospital} />
          <ReviewSection ykiho={ykiho} />
        </>
      )}
    </>
  );

  const position =
    hospital.latitude != null && hospital.longitude != null
      ? { lat: hospital.latitude, lng: hospital.longitude }
      : null;

  if (!position) {
    return (
      <div className="min-h-dvh">
        <HospitalHeader hospital={hospital} itemCrumb={itemCrumb} />
        <PageContainer className="flex flex-col gap-8 pt-6 pb-section md:max-w-2xl lg:max-w-page lg:gap-10 lg:pt-8 [&>*]:lg:max-w-3xl">
          {sections}
        </PageContainer>
      </div>
    );
  }

  /** 모바일 시트와 데스크톱 패널을 같은 마크업의 lg 클래스로만 갈라 서버 렌더와 같게 한다. */
  return (
    <div
      data-sheet-page
      className="flex flex-col max-lg:h-[calc(100dvh-var(--spacing-top-bar)-env(safe-area-inset-top,0px))]"
    >
      <BottomSheet
        label={hospital.name}
        snap={snap}
        onSnapChange={setSnap}
        bottomInset="action-bar"
        scrollRef={setScrollRoot}
        header={<HospitalSheetTitle hospital={hospital} />}
        map={
          <HospitalAreaMap
            ykiho={ykiho}
            name={hospital.name}
            position={position}
            itemCode={item}
            band={comparableBand(summary.data?.avgPrice)}
            directionsQuery={hospital.address?.trim() || hospital.name}
          />
        }
        className="lg:grid lg:flex-none lg:grid-cols-[minmax(0,32rem)_minmax(0,1fr)] lg:overflow-visible xl:grid-cols-[minmax(0,36rem)_minmax(0,1fr)]"
        classNames={{
          map: 'lg:sticky lg:inset-auto lg:top-top-nav lg:col-start-2 lg:row-start-1 lg:h-[calc(100dvh-var(--spacing-top-nav))] lg:border-l lg:border-hairline',
          section:
            'lg:static lg:col-start-1 lg:row-start-1 lg:min-h-[calc(100dvh-var(--spacing-top-nav))] lg:rounded-none lg:shadow-none',
          head: 'border-b border-hairline lg:hidden',
          inset: 'lg:hidden',
          scroller: 'lg:overflow-visible',
        }}
      >
        <HospitalHeader
          hospital={hospital}
          itemCrumb={itemCrumb}
          titleInSheet
        />
        <div className="flex min-w-0 flex-col gap-8 pt-6 px-page pb-section lg:gap-10 lg:pt-8">
          {sections}
        </div>
        <SiteFooter settings={<FooterSettings />} className="lg:hidden" />
      </BottomSheet>
      <HospitalActionBar hospital={hospital} position={position} />
    </div>
  );
}
