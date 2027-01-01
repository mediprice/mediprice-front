'use client';

import { ChevronRight, X } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { distanceBetween, type LatLng } from '@/features/map/map-geo';
import type { NearbyHospital } from '@/features/map/queries';
import { useDistanceLabel } from '@/features/map/use-distance-label';

/** 점을 누르면 바로 옮기지 않고 이름·가장 낮은 가격·거리를 먼저 보여 준다. */
export function NeighborPreview({
  hospital,
  from,
  href,
  onClose,
}: {
  hospital: NearbyHospital;
  from: LatLng;
  href: `/hospitals/${string}?${string}`;
  onClose: () => void;
}) {
  const t = useTranslations('hospitals.detail.areaMap');
  const tActions = useTranslations('common.actions');
  const meters =
    hospital.latitude === null || hospital.longitude === null
      ? null
      : Math.round(
          distanceBetween(from, {
            lat: hospital.latitude,
            lng: hospital.longitude,
          }),
        );
  const distance = useDistanceLabel(meters ?? 0);
  const amount = hospital.minPrice;
  const summary =
    amount != null && meters != null
      ? t('priceAndDistance', { amount, distance })
      : amount != null
        ? t('lowestPrice', { amount })
        : meters != null
          ? t('distance', { distance })
          : null;

  return (
    <div
      role="status"
      className="absolute inset-x-3 top-3 flex items-center gap-2 rounded-xl bg-bg py-2 pr-1 pl-4 shadow-float"
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="line-clamp-2 text-label-bold break-keep text-text-primary">
          {hospital.name}
        </p>
        <p className="text-caption text-text-secondary">{summary}</p>
      </div>
      <Button asChild variant="tint" size="sm" className="shrink-0">
        <Link href={href}>
          {t('open')}
          <ChevronRight aria-hidden="true" />
        </Link>
      </Button>
      <button
        type="button"
        onClick={onClose}
        aria-label={tActions('close')}
        className="flex size-11 shrink-0 items-center justify-center rounded-lg text-text-secondary hover:bg-surface active:bg-surface-strong"
      >
        <X aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
}
