'use client';

import { useQuery } from '@tanstack/react-query';
import { Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { FavoriteButton } from '@/features/favorites/components/favorite-button';
import { DirectionsButton } from '@/features/hospitals/components/directions-button';
import { OpenStatusLine } from '@/features/hospitals/components/open-status-line';
import { toTelHref } from '@/features/hospitals/detail-links';
import { hospitalQueries } from '@/features/hospitals/queries';
import type { LatLng } from '@/features/map/map-geo';

import { ClassAndDistance } from './class-and-distance';
import { PanelBackButton } from './panel-back-button';

/** 데스크톱 왼쪽 패널의 병원 머리이고, 모바일은 HospitalPeekCard가 대신한다. */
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
      <PanelBackButton onClick={onBack}>{t('back')}</PanelBackButton>
      <h2
        data-hospital-title
        tabIndex={-1}
        className="text-heading break-keep outline-none"
      >
        {hospital ? hospital.name : <Skeleton className="h-7 w-56" />}
      </h2>
      <div className="flex flex-col gap-0.5">
        <p className="text-body-sm text-text-secondary">
          <ClassAndDistance
            className={hospital?.className ?? null}
            distanceMeters={distanceMeters}
          />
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
