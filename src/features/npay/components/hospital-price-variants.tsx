'use client';

import { useFormatter, useTranslations } from 'next-intl';

import type { HospitalPrice } from '@/features/npay/price-stream';

export function HospitalPriceVariants({
  id,
  isExpanded,
  hospitalName,
  variants,
}: {
  id: string;
  isExpanded: boolean;
  hospitalName: string;
  variants: readonly HospitalPrice[];
}) {
  const t = useTranslations('items.card');

  return (
    <ul
      id={id}
      hidden={!isExpanded}
      aria-label={t('variantsLabel', { hospital: hospitalName })}
      className="relative z-10 order-7 mt-1 mb-1.5 flex basis-full flex-col divide-y divide-hairline border-l-2 border-hairline pl-3 xl:col-span-full xl:row-start-3"
    >
      {variants.map((row, index) => (
        <li key={index}>
          <VariantRow variant={row} />
        </li>
      ))}
    </ul>
  );
}

function VariantDate({ startDate }: { startDate: string | null }) {
  const t = useTranslations('items.card');
  const format = useFormatter();
  return (
    <span className="text-caption text-text-tertiary">
      {startDate
        ? t('startDate', {
            date: format.dateTime(new Date(startDate), 'date'),
          })
        : t('startDateUnknown')}
    </span>
  );
}

function VariantRow({ variant }: { variant: HospitalPrice }) {
  const tPrice = useTranslations('common.price');
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-2.5">
      <span className="min-w-0 text-body-sm text-text-primary">
        {variant.itemName}
      </span>
      <span className="text-label-bold tabular-nums">
        {tPrice('won', { amount: variant.price })}
      </span>
      <span className="basis-full">
        <VariantDate startDate={variant.startDate} />
      </span>
    </div>
  );
}
