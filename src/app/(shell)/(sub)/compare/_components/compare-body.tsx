'use client';

import { ChevronDown, CircleAlert, Info } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { type RefObject, useId } from 'react';

import { Button } from '@/components/ui/button';
import { SectionHeader } from '@/components/ui/section-header';
import {
  type CompareSummary,
  type ComparisonBasis,
  lowestOf,
} from '@/features/comparison/compare-basis';
import { MAX_COMPARE } from '@/features/comparison/compare-params';
import type {
  ComparisonHospital,
  ComparisonItem,
} from '@/features/comparison/queries';
import { ShareButton } from '@/features/share/share-button';
import { cn } from '@/lib/utils';

import { BasketSyncNotice } from './basket-sync-notice';
import { CompareTable } from './compare-table';

/** 함께 공개한 항목은 많으면 100개라 처음에는 이만큼만 펼친다. */
const INITIAL_COMMON_ITEMS = 8;

export function CompareBody<T extends string>({
  hospitals,
  item,
  itemRow,
  itemName,
  basis,
  settledBasis,
  summary,
  dates,
  otherItems,
  truncatedCount,
  dropped,
  isItemMissing,
  addHref,
  isCommonExpanded,
  onToggleCommon,
  onRemove,
  regionRef,
}: {
  hospitals: readonly ComparisonHospital[];
  item: string | null;
  itemRow: ComparisonItem | null;
  itemName: string | null;
  basis: ComparisonBasis | null;
  settledBasis: ComparisonBasis | null;
  summary: CompareSummary | null;
  dates: readonly (string | null | undefined)[];
  /** 선택 항목을 뺀, 병원들이 함께 공개한 항목. */
  otherItems: readonly ComparisonItem[];
  /** 함께 공개한 항목이 잘렸을 때 받은 항목 수. */
  truncatedCount?: number;
  dropped: number;
  isItemMissing: boolean;
  addHref: Route<T>;
  isCommonExpanded: boolean;
  onToggleCommon: () => void;
  onRemove: (ykiho: string) => void;
  regionRef: RefObject<HTMLDivElement | null>;
}) {
  const t = useTranslations('comparison');
  const regionId = useId();
  const headingId = useId();
  const visibleItems = isCommonExpanded
    ? otherItems
    : otherItems.slice(0, INITIAL_COMMON_ITEMS);

  return (
    <div className="flex flex-col gap-4">
      <SectionHeader
        id={headingId}
        title={t('page.sectionTitle')}
        /** 머리 요약이 같은 조건이 아니라고 이미 말했으면 표 앞에서 되풀이하지 않는다. */
        description={
          summary && summary.basis !== 'sameVariant'
            ? undefined
            : t('page.notice')
        }
        action={<ShareButton dropParams={['dropped']} />}
        className="max-lg:flex-wrap"
      />
      <BasketSyncNotice
        hospitals={hospitals.map((hospital) => ({
          ykiho: hospital.ykiho,
          name: hospital.name,
          itemCode: item,
        }))}
      />
      {dropped > 0 && <Notice>{t('page.dropped', { count: dropped })}</Notice>}
      {isItemMissing && <Notice>{t('page.itemNotFound')}</Notice>}
      {hospitals.length < 2 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-warning-tint px-4 py-3 text-body-sm text-warning">
          <span className="flex items-start gap-2">
            <CircleAlert
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            {t('page.single')}
          </span>
          <Button asChild variant="onTint" size="sm" className="lg:hidden">
            <Link href={addHref}>{t('page.addHospital')}</Link>
          </Button>
        </div>
      )}
      {hospitals.length === 2 && (
        <Button asChild variant="tint" size="md" className="w-full lg:hidden">
          <Link href={addHref}>{t('page.addHospital')}</Link>
        </Button>
      )}
      <CompareTable
        hospitals={hospitals}
        slots={MAX_COMPARE - hospitals.length}
        addHref={addHref}
        item={item}
        itemRow={itemRow}
        itemLowest={basis ? lowestOf(basis.entries) : undefined}
        itemBasis={settledBasis}
        itemName={itemName}
        dates={dates}
        commonItems={hospitals.length < 2 ? [] : visibleItems}
        commonTotal={hospitals.length < 2 ? 0 : otherItems.length}
        onRemove={onRemove}
        regionRef={regionRef}
        regionId={regionId}
        headingId={headingId}
      />
      <div className="flex flex-col items-center gap-2">
        {hospitals.length >= 2 && otherItems.length > INITIAL_COMMON_ITEMS && (
          <Button
            variant="outline"
            size="md"
            aria-expanded={isCommonExpanded}
            aria-controls={regionId}
            onClick={onToggleCommon}
            className="w-full lg:w-auto lg:min-w-60"
          >
            {isCommonExpanded
              ? t('common.showLess')
              : t('common.showAll', { count: otherItems.length })}
            <ChevronDown
              aria-hidden="true"
              className={cn(
                'transition-transform duration-150 ease-standard',
                isCommonExpanded && 'rotate-180',
              )}
            />
          </Button>
        )}
        {truncatedCount !== undefined && (
          <p className="text-caption text-text-tertiary">
            {t('common.truncated', { count: truncatedCount })}
          </p>
        )}
      </div>
    </div>
  );
}

function Notice({ children }: { children: string }) {
  return (
    <p className="flex items-start gap-2 rounded-lg bg-surface px-4 py-3 text-body-sm text-text-primary">
      <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {children}
    </p>
  );
}
