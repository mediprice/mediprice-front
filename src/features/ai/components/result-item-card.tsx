'use client';

import { ChevronRight, MapPin } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { AreaScope } from '@/features/ai/area-filters';
import { isShownReason } from '@/features/ai/result-text';
import type { TurnItem } from '@/features/ai/schemas';
import { mapHrefForItem } from '@/features/map/map-params';
import { useLocationAccess } from '@/features/map/use-location-access';
import { comparableBand } from '@/features/npay/average-verdict';
import { PriceOverview } from '@/features/npay/components/price-overview';
import { formatItemPath } from '@/features/npay/item-name';
import { buildPriceFiltersQuery } from '@/features/npay/price-filters';
import { useCategoryLabel } from '@/features/npay/use-category-label';
import { useRegionalSummary } from '@/features/npay/use-regional-summary';
import { DEFAULT_REGION } from '@/features/regions/service-region';
import type { components } from '@/lib/api/schema';

import { NearbyMapPanel } from './nearby-map-panel';

type NpayItemDetail = components['schemas']['NpayItemDetailResponse'];

export type ItemDetail = Pick<
  NpayItemDetail,
  'code' | 'name' | 'mdivCode' | 'mdivName' | 'sdivName'
>;

/**
 * AI는 항목 코드와 고른 이유만 주고, 이름과 가격은 항상 공개 데이터 API에서 가져온다. 이름을 찾은 항목만 카드로 보여 준다.
 * 사용자가 장소를 말했으면(scope) 그 시도·시군구의 요약을 보여 주고, 병원별 가격 링크도 같은 조건으로 연다.
 */
export function ResultItemCard({
  item,
  detail,
  scope,
  isReasonShared = false,
}: {
  item: TurnItem;
  detail: ItemDetail;
  scope: AreaScope;
  isReasonShared?: boolean;
}) {
  const t = useTranslations('ai.result');
  const tRegion = useTranslations('common.region');
  const categoryLabel = useCategoryLabel();
  const { filters } = scope;
  const summary = useRegionalSummary(item.code, filters);
  const regionLabel =
    scope.kind === 'area' ? scope.label : tRegion(filters.region);
  const query = buildPriceFiltersQuery(filters);
  const access = useLocationAccess();
  const itemName = formatItemPath(detail.name, detail.mdivName);
  const field =
    detail.sdivName ??
    (detail.mdivName ? categoryLabel(detail.mdivCode, detail.mdivName) : null);

  const href =
    `/items/${encodeURIComponent(item.code)}${query ? `?${query}` : ''}` as const;
  /** AI가 쉬운 말로 적은 이유가 있으면 그것을 제목으로 올리고, 공개 자료의 항목 이름("근골격계-슬관절 · 일반")은 아래에 작게 둔다. 다른 후보와 이유가 같으면 제목이 겹치므로 항목 이름을 제목으로 쓴다. */
  const plainName =
    !isReasonShared && isShownReason(item.reason) ? item.reason : null;
  const heading = (
    <>
      {/** 분야 이름이 항목 이름과 같으면 같은 말이 되풀이되므로 다를 때만 보인다. */}
      {!plainName && field && field !== itemName && field !== detail.name && (
        <p className="text-caption-strong text-text-secondary">
          {t('path', { field })}
        </p>
      )}
      <h3 className="text-heading">{plainName ?? itemName}</h3>
      {plainName && (
        <p className="text-body-sm text-text-secondary">{itemName}</p>
      )}
    </>
  );

  /** 장소를 알면 병원을 찾는 일이 먼저다: 지도와 주변 병원 목록을 크게 두고, 지역 평균은 한 줄로 줄인다. */
  if (scope.near) {
    const average = summary.data?.avgPrice;
    return (
      <article className="flex flex-col gap-4 py-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-6">
          <div className="flex min-w-0 flex-col gap-1">{heading}</div>
          <div className="flex shrink-0 flex-col gap-0.5 md:items-end md:text-right">
            {summary.isPending ? (
              <Skeleton className="h-5 w-48" />
            ) : average != null && summary.data ? (
              <p className="text-body-sm text-text-secondary tabular-nums">
                {t('areaAverage', {
                  region: regionLabel,
                  amount: average,
                  count: summary.data.hospitalCount,
                })}
              </p>
            ) : null}
            <Link
              href={href}
              className="inline-flex min-h-11 items-center gap-1 rounded-md text-label text-primary-text hover:underline md:min-h-9"
            >
              {t('viewPrices')}
              <ChevronRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
        {!summary.isPending && (
          <NearbyMapPanel
            code={item.code}
            itemName={itemName}
            near={scope.near}
            band={comparableBand(summary.data?.avgPrice)}
          />
        )}
      </article>
    );
  }

  return (
    <article className="flex flex-col gap-3 py-5 xl:flex-row xl:items-end xl:gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {heading}
        <div className="mt-2 flex flex-col gap-0.5">
          <p className="text-caption-strong text-text-tertiary">
            {scope.kind === 'default' && filters.region === DEFAULT_REGION
              ? t('priceLabelDefault', { region: regionLabel })
              : t('priceLabel', { region: regionLabel })}
          </p>
          {summary.isPending ? (
            <span className="flex flex-col gap-1.5">
              <Skeleton className="h-7 w-36" />
              <Skeleton className="h-4 w-48" />
            </span>
          ) : summary.isError ? (
            <p className="text-body-sm text-text-tertiary">{t('priceError')}</p>
          ) : (
            <PriceOverview summary={summary.data} />
          )}
        </div>
      </div>
      <div className="flex flex-col gap-1 xl:flex-row-reverse">
        <Button asChild variant="tint" size="md" className="w-full xl:w-auto">
          <Link href={href}>
            {t('viewPrices')}
            <ChevronRight aria-hidden="true" />
          </Link>
        </Button>
        {/** 지역을 말하지 않았으면 내 주변 지도로도 갈 수 있게 한다. 지도가 위치 게이트(로그인·동의)를 맡는다. */}
        {scope.kind === 'default' && (
          <Button
            asChild
            variant="ghost"
            size="md"
            className="w-full xl:w-auto"
          >
            <Link href={mapHrefForItem(item.code, filters)}>
              <MapPin aria-hidden="true" />
              {access === 'signedOut' ? t('viewNearbyLogin') : t('viewNearby')}
            </Link>
          </Button>
        )}
      </div>
    </article>
  );
}
