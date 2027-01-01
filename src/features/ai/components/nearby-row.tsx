'use client';

import { Phone } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { DirectionsButton } from '@/features/hospitals/components/directions-button';
import { toTelHref } from '@/features/hospitals/detail-links';
import type { LatLng } from '@/features/map/map-geo';
import type { NearbyHospital } from '@/features/map/queries';
import { useDistanceLabel } from '@/features/map/use-distance-label';
import { cn } from '@/lib/utils';

export function NearbyRow({
  origin,
  code,
  itemName,
  rank,
  hospital,
  isSelected,
  onSelect,
}: {
  /** 내 상황 판에서 잡은 기기 위치이고, 없으면 지도 앱의 현재 위치에서 길찾기를 시작한다. */
  origin: LatLng | null;
  code: string;
  itemName: string;
  rank: number;
  hospital: NearbyHospital;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const t = useTranslations('ai.result.near');
  const distance = useDistanceLabel(hospital.distanceMeters);
  const tel = toTelHref(hospital.phone);
  const href =
    `/hospitals/${encodeURIComponent(hospital.ykiho)}?${new URLSearchParams({ item: code }).toString()}` as const;
  const position =
    hospital.latitude !== null && hospital.longitude !== null
      ? { lat: hospital.latitude, lng: hospital.longitude }
      : null;

  return (
    <article
      className={cn(
        'relative flex flex-col gap-2 px-4 py-3.5 transition-colors duration-200 ease-standard',
        isSelected ? 'bg-primary-tint' : 'hover:bg-surface active:bg-surface',
      )}
      onMouseEnter={onSelect}
      onFocus={onSelect}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={cn(
            'mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-caption-bold tabular-nums',
            isSelected
              ? 'bg-primary text-on-primary'
              : 'bg-surface-strong text-text-secondary',
          )}
        >
          {rank}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h5 className="text-label-bold wrap-break-word">
            <Link
              href={href}
              className="rounded-sm after:absolute after:inset-0 hover:text-primary-text"
            >
              {hospital.name}
            </Link>
          </h5>
          <p className="text-caption text-text-secondary">
            {hospital.className
              ? t('classAndDistance', {
                  className: hospital.className,
                  distance,
                })
              : t('distance', { distance })}
          </p>
          {hospital.address && (
            <p className="text-caption wrap-break-word text-text-tertiary">
              {hospital.address}
            </p>
          )}
          {hospital.minPrice != null && (
            <p className="text-caption text-text-secondary tabular-nums">
              {t('price', { item: itemName, amount: hospital.minPrice })}
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 pl-9">
        <DirectionsButton
          name={hospital.name}
          query={hospital.address?.trim() || hospital.name}
          position={position}
          origin={origin}
        />
        {tel && (
          <Button asChild variant="outline" size="sm" className="relative z-10">
            <a href={tel}>
              <Phone aria-hidden="true" />
              {t('call')}
            </a>
          </Button>
        )}
      </div>
    </article>
  );
}
