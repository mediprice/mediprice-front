'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { SelectedItemCard } from '@/features/hospitals/components/selected-item-card';
import type { VariantSelection } from '@/features/hospitals/detail-links';
import { hospitalHref } from '@/features/hospitals/hospital-href';
import {
  pickVariantRow,
  priceRowName,
} from '@/features/hospitals/price-groups';
import {
  useItemPrices,
  usePriceTrend,
  useRegionSummary,
} from '@/features/hospitals/use-item-prices';
import { DEFAULT_REGION } from '@/features/regions/service-region';

import { PanelBackButton } from './panel-back-button';

export function ItemPriceView({
  ykiho,
  item,
  onBack,
}: {
  ykiho: string;
  item: string;
  onBack: () => void;
}) {
  const t = useTranslations('map.hospital');
  const [variant, setVariant] = useState<VariantSelection | null>(null);
  const prices = useItemPrices(ykiho, item);
  const activeRow = prices.rows
    ? pickVariantRow(prices.rows, variant)
    : undefined;
  const activeVariant = activeRow ? priceRowName(activeRow) : null;
  const trend = usePriceTrend(ykiho, item, activeVariant);
  const summary = useRegionSummary(item, DEFAULT_REGION);
  return (
    <div className="flex flex-col gap-4 pt-2 px-page pb-6">
      <PanelBackButton onClick={onBack}>{t('backToOfferings')}</PanelBackButton>
      <SelectedItemCard
        ykiho={ykiho}
        item={item}
        prices={prices}
        trend={trend}
        summary={summary}
        region={DEFAULT_REGION}
        activeRow={activeRow}
        expectedRows={3}
        onVariantChange={setVariant}
        onClear={onBack}
      />
      <Button asChild variant="outline" size="md" className="w-full">
        <Link href={hospitalHref(ykiho, item)}>{t('detail')}</Link>
      </Button>
    </div>
  );
}
