'use client';

import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Phone } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { SelectedItemCard } from '@/app/(shell)/(sub)/hospitals/[ykiho]/_components/selected-item-card';
import {
  useItemPrices,
  usePriceTrend,
  useRegionSummary,
} from '@/app/(shell)/(sub)/hospitals/[ykiho]/_components/use-item-prices';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { FavoriteButton } from '@/features/favorites/components/favorite-button';
import { DirectionsButton } from '@/features/hospitals/components/directions-button';
import { OpenStatusLine } from '@/features/hospitals/components/open-status-line';
import {
  toTelHref,
  type VariantSelection,
} from '@/features/hospitals/detail-links';
import { hospitalHref } from '@/features/hospitals/hospital-href';
import {
  filterOfferings,
  type HospitalOffering,
  offeringDetail,
  offeringTitle,
  sortOfferings,
} from '@/features/hospitals/offerings';
import {
  pickVariantRow,
  priceRowName,
} from '@/features/hospitals/price-groups';
import { hospitalQueries } from '@/features/hospitals/queries';
import type { LatLng } from '@/features/map/map-geo';
import { useDistanceLabel } from '@/features/map/use-distance-label';
import { DEFAULT_REGION } from '@/features/regions/service-region';

import { OfferingPriceText } from './offering-price-text';

/** 한 분류에서 처음 보여 줄 항목 수. 병원에 따라 수백 개라 나머지는 펼쳐서 본다. */
const GROUP_PREVIEW = 5;

/** 데스크톱 왼쪽 패널의 병원 머리(목록으로, 이름, 진료 상태, 길찾기·전화·관심). 모바일은 요약 카드가 대신한다. */
export function HospitalPanelHeader({
  ykiho,
  distanceMeters,
  origin,
  onBack,
}: {
  ykiho: string;
  distanceMeters: number | null;
  origin: LatLng | null;
  onBack: () => void;
}) {
  const t = useTranslations('map.hospital');
  const detail = useQuery(hospitalQueries.detail(ykiho));
  const hospital = detail.data;
  const tel = toTelHref(hospital?.phone ?? null);
  const position =
    hospital?.latitude != null && hospital.longitude != null
      ? { lat: hospital.latitude, lng: hospital.longitude }
      : null;
  return (
    <div className="flex flex-col gap-3 pt-4 px-page pb-4">
      <button
        type="button"
        onClick={onBack}
        className="-ml-2 flex min-h-10 items-center gap-1 self-start rounded-full px-2 text-label text-text-secondary hover:bg-surface active:bg-surface"
      >
        <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={1.75} />
        {t('back')}
      </button>
      <h2
        data-hospital-title
        tabIndex={-1}
        className="text-title break-keep outline-none"
      >
        {hospital ? hospital.name : <Skeleton className="h-7 w-56" />}
      </h2>
      <div className="flex flex-col gap-0.5">
        <p className="text-body-sm text-text-secondary">
          {distanceMeters === null ? (
            hospital?.className
          ) : (
            <ClassAndDistance
              className={hospital?.className ?? null}
              meters={distanceMeters}
            />
          )}
        </p>
        {hospital && <OpenStatusLine info={hospital.operatingInfo} />}
      </div>
      {hospital && (
        <div className="flex flex-wrap gap-2">
          <DirectionsButton
            name={hospital.name}
            query={hospital.address?.trim() || hospital.name}
            position={position}
            origin={origin}
            variant="primary"
            size="sm"
          />
          {tel && (
            <Button asChild variant="outline" size="sm">
              <a href={tel}>
                <Phone aria-hidden="true" />
                {t('call')}
              </a>
            </Button>
          )}
          <FavoriteButton
            ykiho={ykiho}
            hospital={{
              name: hospital.name,
              className: hospital.className,
              address: hospital.address,
              phone: hospital.phone,
            }}
            variant="labeled"
          />
        </div>
      )}
    </div>
  );
}

function ClassAndDistance({
  className,
  meters,
}: {
  className: string | null;
  meters: number;
}) {
  const distance = useDistanceLabel(meters);
  return <>{[className, distance].filter(Boolean).join(' · ')}</>;
}

/**
 * 병원 패널 본문: 공개 가격 항목(분류별로 묶은 항목과 가격). 항목을 누르면 병원 상세와 같은 가격 카드가 이 자리에서 열린다.
 * 분야 칩을 골랐으면 그 분야만 먼저 보여 주고, 다른 분야는 펼쳐서 본다.
 */
export function HospitalOfferings({
  ykiho,
  categoryCodes,
  item: mapItem,
  itemName,
  fieldName,
  onOpenItem,
}: {
  ykiho: string;
  categoryCodes: readonly string[] | null;
  /** 지도에서 보던 항목. 있으면 그 항목(과 같은 분류)을 맨 앞에 두고 상세 링크에도 실어 보낸다. */
  item: string | null;
  itemName: string;
  fieldName: string | null;
  /** 항목 가격 카드를 열 때(시트 스크롤을 맨 위로). */
  onOpenItem: () => void;
}) {
  const t = useTranslations('map.hospital');
  const tActions = useTranslations('common.actions');
  const offerings = useQuery(hospitalQueries.offerings(ykiho));
  const [item, setItem] = useState<string | null>(null);
  const [showAllFields, setShowAllFields] = useState(false);

  if (item) {
    return (
      <ItemPriceView ykiho={ykiho} item={item} onBack={() => setItem(null)} />
    );
  }
  if (offerings.isPending) {
    return (
      <div aria-hidden="true" className="flex flex-col gap-3 py-4 px-page">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }
  if (offerings.isError) {
    return (
      <div className="flex flex-col items-start gap-3 py-4 px-page">
        <p className="text-body">{t('offeringsError')}</p>
        <Button
          variant="outline"
          size="md"
          isLoading={offerings.isFetching}
          onClick={() => void offerings.refetch()}
        >
          {tActions('retry')}
        </Button>
      </div>
    );
  }
  const all = offerings.data;
  const isFiltered = categoryCodes !== null && !showAllFields;
  const sorted = sortOfferings(
    isFiltered ? filterOfferings(all, categoryCodes) : all,
  );
  const pinned = sorted.find((offering) => offering.npayCode === mapItem);
  const visible = pinned
    ? [
        pinned,
        ...sorted.filter(
          (offering) =>
            offering !== pinned &&
            offering.categoryName === pinned.categoryName,
        ),
        ...sorted.filter(
          (offering) => offering.categoryName !== pinned.categoryName,
        ),
      ]
    : sorted;

  return (
    <div className="flex flex-col gap-5 pt-2 px-page pb-6">
      <div className="flex flex-col gap-1">
        <h3 className="text-subheading">
          {t('offeringsTitle', { count: visible.length })}
        </h3>
        {categoryCodes !== null && fieldName && (
          <p className="flex flex-wrap items-center gap-x-2 text-body-sm text-text-secondary">
            {isFiltered && t('fieldOnly', { field: fieldName })}
            <button
              type="button"
              onClick={() => setShowAllFields((value) => !value)}
              className="min-h-10 text-label text-primary-text hover:underline"
            >
              {isFiltered ? t('showAllFields') : t('showFewer')}
            </button>
          </p>
        )}
      </div>
      {mapItem && !pinned && visible.length > 0 && (
        <p className="text-body-sm text-text-secondary">
          {t('noItemPrice', { item: itemName })}
        </p>
      )}
      {visible.length === 0 ? (
        <p className="text-body-sm text-text-secondary">{t('noOfferings')}</p>
      ) : (
        groupByCategory(visible).map((group) => (
          <OfferingGroup
            key={group.name}
            name={group.name}
            offerings={group.offerings}
            onSelect={(code) => {
              setItem(code);
              onOpenItem();
              requestAnimationFrame(() =>
                document
                  .getElementById('selected-item')
                  ?.focus({ preventScroll: true }),
              );
            }}
          />
        ))
      )}
      <Button asChild variant="outline" size="md" className="w-full">
        <Link href={hospitalHref(ykiho, pinned ? mapItem : null)}>
          {t('detail')}
        </Link>
      </Button>
    </div>
  );
}

function groupByCategory(list: readonly HospitalOffering[]) {
  const groups: { name: string; offerings: HospitalOffering[] }[] = [];
  for (const offering of list) {
    const name = offering.categoryName ?? '';
    const last = groups.at(-1);
    if (last && last.name === name) last.offerings.push(offering);
    else groups.push({ name, offerings: [offering] });
  }
  return groups;
}

function OfferingGroup({
  name,
  offerings,
  onSelect,
}: {
  name: string;
  offerings: HospitalOffering[];
  onSelect: (code: string) => void;
}) {
  const t = useTranslations('map.hospital');
  const [isOpen, setIsOpen] = useState(false);
  const shown = isOpen ? offerings : offerings.slice(0, GROUP_PREVIEW);
  const hidden = offerings.length - shown.length;
  return (
    <section className="flex flex-col">
      <h4 className="pb-1 text-label-bold text-text-secondary">{name}</h4>
      <ul className="divide-y divide-hairline">
        {shown.map((offering) => (
          <li key={offering.npayCode}>
            <button
              type="button"
              onClick={() => onSelect(offering.npayCode)}
              className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-xl px-2 py-3 text-left hover:bg-surface active:bg-surface"
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-body break-keep">
                  {offeringTitle(offering)}
                </span>
                {offeringDetail(offering) && (
                  <span className="text-caption text-text-tertiary">
                    {offeringDetail(offering)}
                  </span>
                )}
              </span>
              <span className="shrink-0 text-right text-label-bold tabular-nums">
                <OfferingPriceText offering={offering} />
              </span>
              <ChevronRight
                aria-hidden="true"
                className="size-5 shrink-0 text-text-tertiary"
                strokeWidth={1.75}
              />
            </button>
          </li>
        ))}
      </ul>
      {(hidden > 0 || isOpen) && offerings.length > GROUP_PREVIEW && (
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((value) => !value)}
          className="min-h-11 self-start text-label text-primary-text hover:underline"
        >
          {isOpen ? t('showFewer') : t('showMore', { count: hidden })}
        </button>
      )}
    </section>
  );
}

/** 항목 하나를 고르면 병원 상세와 같은 가격 카드(이 병원 가격, 서울·경기 평균과의 비교)를 보여 준다. */
function ItemPriceView({
  ykiho,
  item,
  onBack,
}: {
  ykiho: string;
  item: string;
  onBack: () => void;
}) {
  const t = useTranslations('map.hospital');
  const [variant, setVariant] = useState<VariantSelection | null>(null);
  const prices = useItemPrices(ykiho, item);
  const activeRow = prices.rows
    ? pickVariantRow(prices.rows, variant)
    : undefined;
  const activeVariant = activeRow ? priceRowName(activeRow) : null;
  const trend = usePriceTrend(ykiho, item, activeVariant);
  const summary = useRegionSummary(item, DEFAULT_REGION);
  return (
    <div className="flex flex-col gap-4 pt-2 px-page pb-6">
      <button
        type="button"
        onClick={onBack}
        className="-ml-2 flex min-h-10 items-center gap-1 self-start rounded-full px-2 text-label text-text-secondary hover:bg-surface active:bg-surface"
      >
        <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={1.75} />
        {t('backToOfferings')}
      </button>
      <SelectedItemCard
        ykiho={ykiho}
        item={item}
        prices={prices}
        trend={trend}
        summary={summary}
        region={DEFAULT_REGION}
        activeRow={activeRow}
        expectedRows={3}
        onVariantChange={setVariant}
        onClear={onBack}
      />
      <Button asChild variant="outline" size="md" className="w-full">
        <Link href={hospitalHref(ykiho, item)}>{t('detail')}</Link>
      </Button>
    </div>
  );
}
