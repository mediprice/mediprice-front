'use client';

import { ChevronDown } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useFormatter, useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { acceptClick } from '@/components/ui/button';
import { CompareToggle } from '@/features/comparison/components/compare-toggle';
import { FavoriteButton } from '@/features/favorites/components/favorite-button';
import type { HospitalPriceGroup } from '@/features/npay/group-prices';
import type {
  HospitalPrice,
  PriceSortOrder,
} from '@/features/npay/price-stream';
import type { PriceSummary } from '@/features/npay/price-summary';
import { representativeVariant } from '@/features/npay/representative-price';
import { formatLocation } from '@/features/regions/format-location';
import { cn } from '@/lib/utils';

import { AverageTag } from './average-tag';

/**
 * 항목별 가격 목록의 병원 한 줄. 대표 세부 항목(정렬 기준 쪽 끝)의 가격을 쓰고 그 이름("도수치료F 기준")을 3줄째에 둬서,
 * 꼬리표와 가격이 같은 세부 항목을 말하게 한다. 링크도 그 세부 항목을 병원 화면에 넘긴다(hrefFor).
 * 줄 전체는 병원 이름 링크가 덮고, 펼치기·관심·비교함 버튼과 펼친 목록만 그 위(relative z-10)에 올린다.
 * 모바일은 3줄(이름|가격, 종별·지역|평균 대비, 기준·세부|관심·비교), xl부터는 이름·메타 | 가격·평균 대비 | 관심·비교 격자다.
 * 비교 버튼은 "비교"와 "비교 중"의 폭이 같아야 담을 때 옆 열이 밀리지 않는다.
 */
export function HospitalPriceGroupCard<T extends string>({
  group,
  hrefFor,
  summary,
  sort = 'price_asc',
  isTagRepeated = false,
}: {
  group: HospitalPriceGroup;
  /** 행이 보여 준 세부 항목을 병원 화면이 먼저 고르도록 그 행을 받아 링크를 만든다. */
  hrefFor: (variant: HospitalPrice) => Route<T>;
  /** 같은 조건의 항목 요약. 있으면 평균 대비 꼬리표를 보여 준다. */
  summary?: Pick<PriceSummary, 'avgPrice'>;
  /** 목록 정렬. 대표 세부 항목을 정렬 기준과 같은 쪽 끝으로 고른다. */
  sort?: PriceSortOrder;
  /** 바로 앞 줄과 평균 대비 꼬리표가 같은지. 같으면 색을 빼 같은 말이 줄마다 튀지 않게 한다(글과 낭독은 그대로). */
  isTagRepeated?: boolean;
}) {
  const t = useTranslations('items.card');
  const tPrice = useTranslations('common.price');
  /** 항목 가격 화면(/items/[code])에서만 쓰여 경로의 항목 코드를 비교함에 함께 담는다. */
  const { code: itemCode } = useParams<{ code?: string }>();
  const listId = useId();
  const [isExpanded, setIsExpanded] = useState(false);
  const location = formatLocation(group.sidoName, group.sgguName);
  const meta =
    group.className && location
      ? t('meta', { kind: group.className, region: location })
      : group.className || location;
  const representative = representativeVariant(group.variants, sort);
  if (!representative) return null;
  const { variant } = representative;
  const hasVariants = group.variants.length > 1;

  return (
    <article className="relative -mx-2 flex flex-wrap items-center gap-x-3 rounded-xl px-2 pt-3.5 pb-2 hover:bg-surface has-[a:active]:bg-surface xl:grid xl:grid-cols-[minmax(0,1fr)_auto_auto] xl:gap-x-6 xl:py-3">
      <h3 className="order-1 min-w-[min(100%,7rem)] flex-1 basis-0 self-start text-body font-semibold wrap-break-word break-keep xl:col-start-1 xl:row-start-1">
        <Link
          href={hrefFor(variant)}
          className="rounded-sm after:absolute after:inset-0 after:rounded-xl"
        >
          {group.hospitalName}
        </Link>
      </h3>
      <p className="order-2 ml-auto self-start text-price-md xl:col-start-2 xl:row-start-1 xl:text-right">
        {tPrice('won', { amount: variant.price })}
      </p>
      <span aria-hidden="true" className="order-2 basis-full xl:hidden" />

      {/** 모바일은 종별·지역(2줄째)과 기준·세부(3줄째)가 각각 꼬리표·버튼과 줄을 나누고, xl부터는 이름 아래 한 줄로 잇는다. */}
      <div className="contents xl:col-start-1 xl:row-start-2 xl:flex xl:min-w-0 xl:items-center xl:gap-x-1.5">
        {meta && (
          <p className="order-3 text-body-sm text-text-secondary xl:shrink-0">
            {meta}
          </p>
        )}
        <p
          className={cn(
            'order-5 flex min-h-9 min-w-[min(100%,8rem)] flex-1 basis-0 items-center gap-1.5 text-caption text-text-tertiary xl:min-h-0 xl:min-w-0 xl:flex-initial',
            meta &&
              (variant.itemName || hasVariants) &&
              "xl:before:content-['·']",
          )}
        >
          {variant.itemName && (
            <span className="truncate">
              {t('basis', { name: variant.itemName })}
            </span>
          )}
          {hasVariants && (
            <button
              type="button"
              aria-expanded={isExpanded}
              aria-controls={listId}
              /** 빠르게 두 번 누른 둘째 누름은 버린다(열렸다 바로 닫히지 않게). */
              onClick={(event) => {
                if (acceptClick(event)) setIsExpanded((value) => !value);
              }}
              className="touch-target z-10 inline-flex shrink-0 items-center gap-0.5 rounded-sm text-caption-strong text-primary-text hover:underline"
            >
              {isExpanded
                ? t('hideVariants')
                : t('showVariants', { count: group.variants.length })}
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  'size-4 transition-transform duration-150 ease-standard',
                  isExpanded && 'rotate-180',
                )}
              />
            </button>
          )}
        </p>
      </div>

      {summary?.avgPrice != null && (
        <AverageTag
          price={variant.price}
          average={summary.avgPrice}
          className={cn(
            'order-4 ml-auto xl:col-start-2 xl:row-start-2',
            isTagRepeated && 'text-text-tertiary',
          )}
        />
      )}
      <span aria-hidden="true" className="order-4 basis-full xl:hidden" />

      {/** 버튼 사이 틈을 눌러도 줄 링크로 넘어가지 않게 묶음째 링크 위에 올린다. */}
      <div className="relative z-10 order-6 ml-auto flex max-w-full flex-wrap items-center justify-end gap-1 xl:col-start-3 xl:row-span-2 xl:row-start-1">
        <FavoriteButton
          ykiho={group.ykiho}
          hospital={{
            name: group.hospitalName,
            className: group.className,
            address: null,
            phone: null,
          }}
          variant="icon"
          className="touch-target size-9"
        />
        <CompareToggle
          ykiho={group.ykiho}
          name={group.hospitalName}
          itemCode={itemCode}
          className="min-h-8 min-w-[5.25rem] gap-1 px-2.5 py-1 text-caption-bold [&_svg]:size-4"
        />
      </div>

      {hasVariants && (
        <ul
          id={listId}
          hidden={!isExpanded}
          aria-label={t('variantsLabel', { hospital: group.hospitalName })}
          className="relative z-10 order-7 mt-1 mb-1.5 flex basis-full flex-col divide-y divide-hairline border-l-2 border-hairline pl-3 xl:col-span-full xl:row-start-3"
        >
          {group.variants.map((row, index) => (
            <li key={index}>
              <VariantRow variant={row} />
            </li>
          ))}
        </ul>
      )}
    </article>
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
