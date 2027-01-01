'use client';

import type { Route } from 'next';
import { useFormatter, useTranslations } from 'next-intl';
import { type CSSProperties, type RefObject, useRef } from 'react';

import { Skeleton } from '@/components/ui/skeleton';
import type { ComparisonBasis } from '@/features/comparison/compare-basis';
import type {
  ComparisonHospital,
  ComparisonItem,
} from '@/features/comparison/queries';
import { cn } from '@/lib/utils';

import { CommonItemRows } from './common-item-rows';
import { CompareColgroup } from './compare-colgroup';
import { CompareHeadRow } from './compare-head-row';
import { HospitalInfoRows } from './hospital-info-rows';
import { InfoRow } from './info-row';
import { PriceRow } from './price-row';
import { StickyNames } from './sticky-names';

/** 표의 최소 폭(TABLE_CLASS의 6rem + 병원 수 × 7.5rem)보다 상자가 좁을 때만 "옆으로 밀어" 안내를 보인다. */
const SCROLL_HINT_BELOW: Record<number, string> = {
  1: '@max-[13.5rem]:block',
  2: '@max-[21rem]:block',
  3: '@max-[28.5rem]:block',
};

const TABLE_CLASS =
  'w-full min-w-[calc(6rem+var(--cols)*7.5rem)] table-fixed border-collapse text-left lg:min-w-0';

/** 행끼리 비교하는 것이 목적이라 모바일에서도 카드로 쪼개지 않고 옆으로 밀어 보는 표로 둔다. */
export function CompareTable<T extends string>({
  hospitals,
  slots,
  addHref,
  item,
  itemRow,
  itemLowest,
  itemBasis,
  itemName,
  dates,
  commonItems,
  commonTotal,
  onRemove,
  regionRef,
  regionId,
  headingId,
}: {
  hospitals: readonly ComparisonHospital[];
  slots: number;
  addHref: Route<T>;
  item: string | null;
  itemRow: ComparisonItem | null;
  /** 선택 항목 줄의 "최저" 병원이며 머리 결론과 같은 기준이다. */
  itemLowest?: ReadonlySet<string>;
  /** 정해지면 선택 항목 줄이 머리 결론과 같은 가격을 보인다. */
  itemBasis: ComparisonBasis | null;
  itemName: string | null;
  /** 병원 순서대로이고 undefined는 불러오는 중이다. */
  dates: readonly (string | null | undefined)[];
  commonItems: readonly ComparisonItem[];
  commonTotal: number;
  onRemove: (ykiho: string) => void;
  regionRef: RefObject<HTMLDivElement | null>;
  regionId: string;
  /** 표 위 SectionHeader 제목의 id로, 스크롤 영역의 이름이 된다. */
  headingId: string;
}) {
  const t = useTranslations('comparison.table');
  const format = useFormatter();
  const columnCount = 1 + hospitals.length + slots;
  const infoRows = 3 + (itemRow ? 2 : 0);
  const headRowRef = useRef<HTMLTableRowElement>(null);
  /** CSSProperties 타입이 CSS 변수(--x)를 몰라 단언한다. */
  const tableStyle = { '--cols': hospitals.length } as CSSProperties;

  return (
    <div>
      <div className="@container -mx-page lg:mx-0">
        <p
          className={cn(
            'hidden px-page pb-2 text-caption text-text-secondary',
            SCROLL_HINT_BELOW[hospitals.length],
          )}
        >
          {t('scrollHint')}
        </p>
        <StickyNames
          hospitals={hospitals}
          slots={slots}
          label={t('hospital')}
          tableStyle={tableStyle}
          tableClassName={TABLE_CLASS}
          scrollerRef={regionRef}
          headRowRef={headRowRef}
        />
        <div
          ref={regionRef}
          id={regionId}
          role="region"
          aria-labelledby={headingId}
          tabIndex={0}
          className="overflow-x-auto overscroll-x-contain border-y border-hairline bg-bg -outline-offset-2"
        >
          <table style={tableStyle} className={TABLE_CLASS}>
            <caption className="sr-only">
              {itemName ? t('caption', { item: itemName }) : t('captionNoItem')}
            </caption>
            <CompareColgroup hospitals={hospitals} slots={slots} />
            <tbody>
              <CompareHeadRow
                rowRef={headRowRef}
                hospitals={hospitals}
                slots={slots}
                slotRowSpan={1 + infoRows}
                addHref={addHref}
                item={item}
                onRemove={onRemove}
              />

              {itemRow && (
                <>
                  <PriceRow
                    hospitals={hospitals}
                    row={itemRow}
                    lowest={itemLowest}
                    basis={itemBasis}
                    label={t('price')}
                    sublabel={itemName}
                    isEmphasized
                  />
                  <InfoRow label={t('startDate')} hospitals={hospitals}>
                    {(_, index) => {
                      const date = dates[index];
                      if (date === undefined)
                        return <Skeleton className="h-5 w-24" />;
                      return date ? (
                        <span className="whitespace-nowrap tabular-nums">
                          {format.dateTime(new Date(date), 'date')}
                        </span>
                      ) : (
                        <>
                          <span
                            aria-hidden="true"
                            className="text-text-tertiary"
                          >
                            {t('dateNone')}
                          </span>
                          <span className="sr-only">
                            {t('startDateUnknown')}
                          </span>
                        </>
                      );
                    }}
                  </InfoRow>
                </>
              )}

              <HospitalInfoRows hospitals={hospitals} />
            </tbody>

            <CommonItemRows
              hospitals={hospitals}
              items={commonItems}
              total={commonTotal}
              columnCount={columnCount}
              slots={slots}
            />
          </table>
        </div>
      </div>
    </div>
  );
}
