'use client';

import { useQuery } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { DirectionsButton } from '@/features/hospitals/components/directions-button';
import { OpenStatusLine } from '@/features/hospitals/components/open-status-line';
import { offeringTitle, pickHighlights } from '@/features/hospitals/offerings';
import { hospitalQueries } from '@/features/hospitals/queries';
import type { LatLng } from '@/features/map/map-geo';
import { useDistanceLabel } from '@/features/map/use-distance-label';

import { OfferingPriceText } from './offering-price-text';

/**
 * 모바일에서 핀을 누르면 시트 머리에 뜨는 작은 카드. 지도를 거의 가리지 않고, 대표 항목 두 개와 길찾기를 보여 준다.
 * 위로 끌거나 "공개 가격 보기"를 누르면 시트가 펼쳐져 병원 패널이 된다.
 */
export function HospitalPeekCard({
  ykiho,
  distanceMeters,
  categoryCodes,
  item,
  itemName,
  origin,
  onClose,
  onExpand,
  isExpanded,
}: {
  ykiho: string;
  distanceMeters: number | null;
  categoryCodes: readonly string[] | null;
  /** 지도에서 보던 항목. 있으면 대표 항목 대신 이 병원의 그 항목 가격을 보여 준다. */
  item: string | null;
  itemName: string;
  origin: LatLng | null;
  onClose: () => void;
  onExpand: () => void;
  /** 시트를 펼쳐 공개 가격 항목이 아래에 보이면 펼치기 버튼을 뺀다. */
  isExpanded: boolean;
}) {
  const t = useTranslations('map.hospital');
  const detail = useQuery(hospitalQueries.detail(ykiho));
  const offerings = useQuery(hospitalQueries.offerings(ykiho));
  const hospital = detail.data;
  const list = offerings.data ?? [];
  const itemOffering = list.find((offering) => offering.npayCode === item);
  const highlights = itemOffering
    ? [itemOffering]
    : item
      ? []
      : pickHighlights(list, categoryCodes);
  const rest = list.length - highlights.length;
  const position =
    hospital?.latitude != null && hospital.longitude != null
      ? { lat: hospital.latitude, lng: hospital.longitude }
      : null;

  return (
    <div className="flex flex-col gap-3 px-page pb-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2
            data-hospital-title
            tabIndex={-1}
            className="text-title break-keep outline-none"
          >
            {hospital ? hospital.name : <Skeleton className="h-7 w-48" />}
          </h2>
          <p className="text-body-sm text-text-secondary">
            <SubLine
              className={hospital?.className ?? null}
              distanceMeters={distanceMeters}
            />
          </p>
          {hospital && <OpenStatusLine info={hospital.operatingInfo} />}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('close')}
          className="-mt-1 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-full text-text-secondary hover:bg-surface active:bg-surface"
        >
          <X aria-hidden="true" className="size-5" strokeWidth={1.75} />
        </button>
      </div>
      {offerings.isPending ? (
        <Skeleton className="h-9 w-3/4 rounded-full" />
      ) : highlights.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5">
          {highlights.map((offering) => (
            <li
              key={offering.npayCode}
              className="rounded-full bg-surface px-3 py-1.5 text-label"
            >
              <span className="font-semibold">{offeringTitle(offering)}</span>{' '}
              <span className="tabular-nums">
                <OfferingPriceText offering={offering} />
              </span>
            </li>
          ))}
          {rest > 0 && (
            <li className="rounded-full px-1 py-1.5 text-label text-text-secondary">
              {t('moreOfferings', { count: rest })}
            </li>
          )}
        </ul>
      ) : (
        <p className="text-body-sm text-text-secondary">
          {offerings.isError
            ? t('offeringsError')
            : item && list.length > 0
              ? t('noItemPrice', { item: itemName })
              : t('noOfferings')}
        </p>
      )}
      <div className="flex gap-2">
        {hospital && (
          <DirectionsButton
            name={hospital.name}
            query={hospital.address?.trim() || hospital.name}
            position={position}
            origin={origin}
            variant="primary"
            size="sm"
            className="flex-1"
          />
        )}
        {!isExpanded && (
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={onExpand}
          >
            {t('showOfferings')}
          </Button>
        )}
      </div>
    </div>
  );
}

function SubLine({
  className,
  distanceMeters,
}: {
  className: string | null;
  distanceMeters: number | null;
}) {
  return distanceMeters === null ? (
    <>{className}</>
  ) : (
    <WithDistance className={className} meters={distanceMeters} />
  );
}

function WithDistance({
  className,
  meters,
}: {
  className: string | null;
  meters: number;
}) {
  const distance = useDistanceLabel(meters);
  return <>{[className, distance].filter(Boolean).join(' · ')}</>;
}
