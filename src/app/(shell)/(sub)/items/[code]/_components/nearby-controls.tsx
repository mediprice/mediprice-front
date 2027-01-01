'use client';

import { useTranslations } from 'next-intl';

import { SegmentedControl } from '@/components/ui/segmented-control';
import { Select } from '@/components/ui/select';
import { RADIUS_OPTIONS } from '@/features/map/map-geo';

import type { NearbyOptions } from './item-view';

export function NearbyControls({
  itemPath,
  title,
  sort,
  radius,
  onChange,
  onShowRegional,
}: NearbyOptions & {
  /** 모바일 시트 머리에만 보이는 항목 이름. */
  itemPath?: string;
  title: string;
  onChange: (next: Partial<NearbyOptions>) => void;
  onShowRegional: () => void;
}) {
  const t = useTranslations('items.nearby');

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          {itemPath && (
            <p className="truncate text-caption text-text-secondary lg:hidden">
              {itemPath}
            </p>
          )}
          <h2 className="text-heading break-keep">{title}</h2>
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
          onValueChange={(value) => onChange({ sort: value })}
          options={[
            { value: 'distance', label: t('sortDistance') },
            { value: 'price', label: t('sortPrice') },
          ]}
          className="min-w-0 flex-1"
        />
        <Select
          aria-label={t('radiusLabel')}
          value={String(radius)}
          onValueChange={(value) => {
            const next = RADIUS_OPTIONS.find(
              (option) => String(option) === value,
            );
            if (next !== undefined) onChange({ radius: next });
          }}
          options={RADIUS_OPTIONS.map((value) => ({
            value: String(value),
            label: t('radius', { km: value / 1000 }),
          }))}
          className="min-h-11 w-24 shrink-0 text-label"
        />
      </div>
    </div>
  );
}
