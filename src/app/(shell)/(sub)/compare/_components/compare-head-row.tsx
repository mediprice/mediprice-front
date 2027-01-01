'use client';

import { ChevronRight, Plus, X } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import type { RefObject } from 'react';

import { CompareNumber } from '@/features/comparison/components/compare-number';
import type { ComparisonHospital } from '@/features/comparison/queries';

import { LABEL_CELL } from './price-row';

export function CompareHeadRow<T extends string>({
  rowRef,
  hospitals,
  slots,
  slotRowSpan,
  addHref,
  item,
  onRemove,
}: {
  rowRef: RefObject<HTMLTableRowElement | null>;
  hospitals: readonly ComparisonHospital[];
  slots: number;
  /** 데스크톱의 빈 칸(병원 추가)이 덮는 행 수. */
  slotRowSpan: number;
  addHref: Route<T>;
  item: string | null;
  onRemove: (ykiho: string) => void;
}) {
  const t = useTranslations('comparison.table');
  const tPage = useTranslations('comparison.page');
  const detailQuery = item ? `?item=${item}` : '';

  return (
    <tr ref={rowRef} className="border-b border-hairline">
      <td className={LABEL_CELL}>{t('hospital')}</td>
      {hospitals.map((hospital, index) => (
        <th
          key={hospital.ykiho}
          scope="col"
          className="px-2.5 py-3 align-top lg:px-6 lg:py-5"
        >
          <div className="flex items-start justify-between gap-2">
            <CompareNumber
              value={index + 1}
              size="sm"
              className="lg:h-7 lg:min-w-7"
            />
            <button
              type="button"
              aria-label={t('remove', { name: hospital.name })}
              onClick={() => onRemove(hospital.ykiho)}
              className="touch-target -mt-1 -mr-1.5 flex size-8 shrink-0 items-center justify-center rounded-full text-text-secondary hover:bg-surface active:bg-surface-strong"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>
          <p
            title={hospital.name}
            className="mt-1.5 line-clamp-2 text-label-bold break-keep text-text-primary lg:line-clamp-3 lg:text-heading"
          >
            {hospital.name}
          </p>
          {hospital.className && (
            <p className="mt-0.5 text-caption text-text-tertiary">
              {hospital.className}
            </p>
          )}
          <Link
            href={`/hospitals/${encodeURIComponent(hospital.ykiho)}${detailQuery}`}
            className="-mb-2 inline-flex min-h-11 items-center gap-0.5 text-label text-primary-text hover:underline"
          >
            {t('detail')}
            <ChevronRight aria-hidden="true" className="size-4" />
          </Link>
        </th>
      ))}
      {Array.from({ length: slots }, (_, index) => (
        <td
          key={index}
          rowSpan={slotRowSpan}
          className="relative hidden lg:table-cell"
        >
          <Link
            href={addHref}
            className="absolute inset-4 flex flex-col items-center justify-center gap-1.5 rounded-xl bg-primary-tint text-label-bold text-primary-text hover:bg-primary-tint-hover active:bg-primary-tint-pressed"
          >
            <Plus aria-hidden="true" className="size-5" />
            {tPage('addHospital')}
          </Link>
        </td>
      ))}
    </tr>
  );
}
