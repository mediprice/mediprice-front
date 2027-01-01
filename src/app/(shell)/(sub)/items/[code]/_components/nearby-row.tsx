'use client';

import { Phone } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { CompareToggle } from '@/features/comparison/components/compare-toggle';
import { DirectionsButton } from '@/features/hospitals/components/directions-button';
import { toTelHref } from '@/features/hospitals/detail-links';
import { hospitalHref } from '@/features/hospitals/hospital-href';
import type { LatLng } from '@/features/map/map-geo';
import type { NearbyHospital } from '@/features/map/queries';
import { useDistanceLabel } from '@/features/map/use-distance-label';
import { AverageTag } from '@/features/npay/components/average-tag';

/** 줄 전체가 병원 화면 링크다(이름 링크의 after가 줄을 덮는다). */
export function NearbyRow({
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
      {/* 버튼 사이 틈을 눌러도 줄 링크로 넘어가지 않게 묶음째 링크 위에 올린다. */}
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
