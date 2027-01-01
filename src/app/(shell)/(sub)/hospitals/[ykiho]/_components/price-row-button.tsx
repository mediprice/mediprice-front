'use client';

import { Check, ChevronRight } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';

import { PriceRange } from '@/components/ui/price-range';
import { VariantName } from '@/features/hospitals/components/variant-name';
import type { VariantSelection } from '@/features/hospitals/detail-links';
import { priceRowName } from '@/features/hospitals/price-groups';
import { lastSegment } from '@/features/npay/item-name';
import type { components } from '@/lib/api/schema';
import { cn } from '@/lib/utils';

import { priceRowKey } from './price-row-key';

type PriceRow = components['schemas']['HospitalItemPriceResponse'];

export function PriceRowButton({
  row,
  isSelected,
  onSelect,
}: {
  row: PriceRow;
  isSelected: boolean;
  onSelect: (code: string, variant: VariantSelection) => void;
}) {
  const t = useTranslations('hospitals.detail.prices');
  const format = useFormatter();
  const name = priceRowName(row);
  const standardName = lastSegment(row.itemName);
  const variant = { name, price: row.price };

  return (
    <button
      type="button"
      aria-current={isSelected || undefined}
      data-price-row={priceRowKey(row.npayCode, variant)}
      onClick={() => onSelect(row.npayCode, variant)}
      className={cn(
        '-mx-2 my-1 flex w-[calc(100%+1rem)] items-center gap-2 rounded-xl px-2 py-3 text-left transition-colors',
        isSelected
          ? 'bg-primary-tint'
          : 'hover:bg-surface active:bg-surface-strong',
      )}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-start justify-between gap-3">
          <span
            className={cn(
              'flex min-w-0 items-center gap-1.5 text-label text-text-primary',
              isSelected && 'text-label-bold text-primary-text',
            )}
          >
            {isSelected && (
              <Check aria-hidden="true" className="size-4 shrink-0" />
            )}
            <span className="min-w-0">
              <VariantName name={name} />
            </span>
          </span>
          <PriceRange
            min={row.price}
            max={row.price}
            className="shrink-0 text-label-bold text-text-primary"
          />
        </span>
        <span className="text-caption text-text-tertiary">
          {standardName !== name && (
            <span title={row.itemName} className="block">
              {standardName}
            </span>
          )}
          {row.startDate &&
            t('appliedOn', {
              date: format.dateTime(new Date(row.startDate), 'date'),
            })}
        </span>
      </span>
      <ChevronRight
        aria-hidden="true"
        className="size-5 shrink-0 text-text-tertiary"
      />
    </button>
  );
}
