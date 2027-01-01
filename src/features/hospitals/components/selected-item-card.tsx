'use client';

import { ArrowDown, ChevronRight, X } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { RollingNumber } from '@/components/ui/rolling-number';
import { Skeleton } from '@/components/ui/skeleton';
import {
  decodeYkiho,
  type VariantSelection,
} from '@/features/hospitals/detail-links';
import { priceRowName } from '@/features/hospitals/price-groups';
import type {
  ItemPrices,
  PriceTrendState,
  RegionSummaryState,
} from '@/features/hospitals/use-item-prices';
import { useStickyError } from '@/features/hospitals/use-sticky-error';
import { LiveFeeCheck } from '@/features/live-fee/components/live-fee-check';
import type { ServiceRegion } from '@/features/regions/service-region';
import { ApiError } from '@/lib/api/errors';

import { RegionComparison } from './region-comparison';
import { SectionError } from './section-error';
import { SelectedItemSkeleton } from './selected-item-skeleton';
import { TrendNote } from './trend-note';
import { VariantPicker } from './variant-picker';

type ItemRow = NonNullable<ItemPrices['rows']>[number];

export function SelectedItemCard({
  ykiho: ykihoProp,
  item,
  prices,
  trend,
  summary,
  region,
  activeRow,
  expectedRows,
  onVariantChange,
  onClear,
  onBackToList,
}: {
  /** 병원 상세 밖(지도 탭)에서만 넘기고, 없으면 주소의 병원이다. */
  ykiho?: string;
  item: string;
  prices: ItemPrices;
  trend: PriceTrendState;
  summary: RegionSummaryState;
  /** 항목 가격 목록에서 왔으면 그 목록의 지역이다. */
  region: ServiceRegion;
  /** 지금 고른 세부 항목 행(prices.rows 중 하나). */
  activeRow: ItemRow | undefined;
  /** 불러오는 동안 자리를 잡을 세부 항목 수(목록에서 고른 경우 이미 아는 값). */
  expectedRows: number;
  onVariantChange: (variant: VariantSelection) => void;
  onClear: () => void;
  /** 아래 목록에서 골랐을 때만 있고 고른 행으로 돌아간다. */
  onBackToList?: () => void;
}) {
  const t = useTranslations('hospitals.detail.selected');
  const tPrice = useTranslations('common.price');
  const params = useParams<{ ykiho?: string }>();
  const ykiho = ykihoProp ?? decodeYkiho(params.ykiho ?? '');
  const format = useFormatter();
  const [isExpanded, setIsExpanded] = useState(false);
  const { displayName, rows } = prices;
  const failure = useStickyError(prices.error, prices.refetch);
  const formatDate = (date: string) => format.dateTime(new Date(date), 'date');
  const isLoading =
    prices.isPending || !rows || (trend.isPending && !trend.error);
  /** 주소에 남은 옛 항목 코드처럼 더 이상 없는 항목이면 다시 시도해도 소용없다. */
  const isMissing =
    failure.error instanceof ApiError &&
    (failure.error.code === 'NPAY_ITEM_NOT_FOUND' ||
      failure.error.status === 404);

  return (
    <section
      id="selected-item"
      tabIndex={-1}
      aria-labelledby="selected-item-title"
      aria-busy={isLoading || undefined}
      className="flex scroll-mt-14 flex-col gap-4 rounded-xl border border-primary/30 bg-bg px-5 py-5 outline-none focus-visible:outline-2 max-[22rem]:px-4 lg:px-6 lg:py-6"
    >
      <div className="flex items-start justify-between gap-3">
        <h2
          id="selected-item-title"
          className="min-w-0 pt-2.5 text-label-bold break-keep text-primary-text"
        >
          {displayName ? (
            t('label', { name: displayName })
          ) : isMissing ? (
            t('missingLabel')
          ) : (
            <Skeleton className="h-5 w-40" />
          )}
        </h2>
        <button
          type="button"
          onClick={onClear}
          aria-label={t('clear')}
          className="-mr-2 flex size-11 shrink-0 items-center justify-center rounded-lg text-text-secondary hover:bg-surface active:bg-surface-strong"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>

      {onBackToList && (
        <button
          type="button"
          onClick={onBackToList}
          className="-mt-3 inline-flex min-h-11 w-fit items-center gap-1 text-label-bold text-primary-text hover:underline"
        >
          <ArrowDown aria-hidden="true" className="size-4" />
          {t('backToList')}
        </button>
      )}

      {isMissing ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-body-sm text-text-secondary">{t('missing')}</p>
          <Button variant="outline" size="md" onClick={onClear}>
            {t('clear')}
          </Button>
        </div>
      ) : failure.error ? (
        <SectionError
          error={failure.error}
          onRetry={() => void failure.retry()}
          isRetrying={failure.isRetrying}
        />
      ) : isLoading || !rows ? (
        <SelectedItemSkeleton rowCount={expectedRows} />
      ) : !activeRow ? (
        <p className="text-body-sm text-text-secondary">{t('notOffered')}</p>
      ) : (
        <>
          <div aria-live="polite" className="flex min-w-0 flex-col gap-1">
            <p className="text-price-lg wrap-anywhere text-text-primary">
              <RollingNumber
                value={activeRow.price}
                format={(amount) => tPrice('won', { amount })}
              />
            </p>
            <p className="text-caption text-text-secondary">
              {activeRow.startDate
                ? t('singleMeta', {
                    name: priceRowName(activeRow),
                    date: formatDate(activeRow.startDate),
                  })
                : priceRowName(activeRow)}
            </p>
          </div>

          <RegionComparison
            item={item}
            price={activeRow.price}
            summary={summary}
            region={region}
          />

          {rows.length > 1 && (
            <VariantPicker
              item={item}
              rows={rows}
              activeRow={activeRow}
              isExpanded={isExpanded}
              onToggleExpanded={() => setIsExpanded((value) => !value)}
              onVariantChange={onVariantChange}
            />
          )}

          <TrendNote trend={trend} />

          <LiveFeeCheck
            key={`${ykiho}:${item}`}
            ykiho={ykiho}
            npayCode={item}
          />
        </>
      )}

      {!isLoading && !isMissing && (
        <Link
          href={`/items/${item}`}
          className="inline-flex min-h-11 w-fit items-center gap-1 text-label-bold text-primary-text hover:underline"
        >
          {t('compare')}
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      )}
    </section>
  );
}
