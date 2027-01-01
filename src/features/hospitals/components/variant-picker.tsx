'use client';

import { ChevronDown } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useId } from 'react';

import { PriceRange } from '@/components/ui/price-range';
import type { VariantSelection } from '@/features/hospitals/detail-links';
import {
  priceRowName,
  visibleVariantRows,
} from '@/features/hospitals/price-groups';
import type { ItemPrices } from '@/features/hospitals/use-item-prices';
import { cn } from '@/lib/utils';

import { VariantName } from './variant-name';

/** 아래 "공개 가격" 목록에 모두 있어 접힌 카드에는 이만큼만 보인다. */
export const VISIBLE_VARIANTS = 3;

type ItemRow = NonNullable<ItemPrices['rows']>[number];

export function VariantPicker({
  item,
  rows,
  activeRow,
  isExpanded,
  onToggleExpanded,
  onVariantChange,
}: {
  item: string;
  rows: ItemRow[];
  activeRow: ItemRow;
  isExpanded: boolean;
  onToggleExpanded: () => void;
  onVariantChange: (variant: VariantSelection) => void;
}) {
  const t = useTranslations('hospitals.detail.selected');
  const format = useFormatter();
  const listId = useId();
  const formatDate = (date: string) => format.dateTime(new Date(date), 'date');
  const shownRows = isExpanded
    ? rows
    : visibleVariantRows(rows, activeRow, VISIBLE_VARIANTS);

  return (
    <fieldset className="flex min-w-0 flex-col">
      <legend className="mb-2 text-caption-strong text-text-secondary">
        {t('variants', { count: rows.length })}
      </legend>
      <div
        id={listId}
        className="flex flex-col divide-y divide-hairline border-y border-hairline"
      >
        {shownRows.map((row, index) => {
          const name = priceRowName(row);
          return (
            <label
              key={`${name}-${index}`}
              className={cn(
                'flex min-h-12 cursor-pointer items-center gap-3 px-3.5 py-2.5 hover:bg-surface active:bg-surface',
                'has-checked:bg-primary-tint has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-focus-ring',
              )}
            >
              <input
                type="radio"
                name={`variant-${item}`}
                value={name}
                checked={row === activeRow}
                onChange={() => onVariantChange({ name, price: row.price })}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className="flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-border-strong peer-checked:border-primary peer-checked:[&>span]:opacity-100"
              >
                <span className="size-2.5 rounded-full bg-primary opacity-0" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col peer-checked:[&>span:first-child]:text-label-bold">
                <span className="text-label text-text-primary">
                  <VariantName name={name} />
                </span>
                <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="text-caption text-text-tertiary">
                    {row.startDate &&
                      t('appliedOn', {
                        date: formatDate(row.startDate),
                      })}
                  </span>
                  <PriceRange
                    min={row.price}
                    max={row.price}
                    className="ml-auto max-w-full text-label-bold wrap-anywhere text-text-primary"
                  />
                </span>
              </span>
            </label>
          );
        })}
      </div>
      {rows.length > VISIBLE_VARIANTS && (
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls={listId}
          onClick={onToggleExpanded}
          className="mt-1 inline-flex min-h-11 w-fit items-center gap-1 text-label-bold text-primary-text hover:underline"
        >
          {isExpanded ? t('showLess') : t('showAll', { count: rows.length })}
          <ChevronDown
            aria-hidden="true"
            className={cn(
              'size-4 transition-transform duration-200 ease-standard motion-reduce:transition-none',
              isExpanded && 'rotate-180',
            )}
          />
        </button>
      )}
    </fieldset>
  );
}
