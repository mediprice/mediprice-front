'use client';

import { ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import type { NearbyHospital } from '@/features/map/queries';
import { useDistanceLabel } from '@/features/map/use-distance-label';

export function NearbyRow({
  hospital,
  item,
  isSelected,
  onSelect,
}: {
  hospital: NearbyHospital;
  item: string | null;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const t = useTranslations('map.tab');
  const tPrice = useTranslations('common.price');
  const distance = useDistanceLabel(hospital.distanceMeters);
  return (
    <button
      type="button"
      aria-current={isSelected || undefined}
      data-row-id={hospital.ykiho}
      onClick={onSelect}
      className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-xl px-2 py-3.5 text-left hover:bg-surface active:bg-surface aria-[current=true]:bg-primary-tint"
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-body font-semibold break-keep">
          {hospital.name}
        </span>
        <span className="text-body-sm text-text-secondary">
          {[hospital.className, distance].filter(Boolean).join(' · ')}
        </span>
        {!item && hospital.itemCount !== null && (
          <span className="text-caption text-text-tertiary">
            {t('itemCount', { count: hospital.itemCount })}
          </span>
        )}
      </span>
      {item && (
        <span className="shrink-0 text-label-bold tabular-nums">
          {hospital.minPrice === null
            ? tPrice('none')
            : tPrice('won', { amount: hospital.minPrice })}
        </span>
      )}
      <ChevronRight
        aria-hidden="true"
        className="size-5 shrink-0 text-text-tertiary"
      />
    </button>
  );
}
