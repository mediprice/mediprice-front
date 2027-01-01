'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { hospitalHref } from '@/features/hospitals/hospital-href';
import {
  filterOfferings,
  groupByCategory,
  sortOfferings,
} from '@/features/hospitals/offerings';
import { hospitalQueries } from '@/features/hospitals/queries';

import { ItemPriceView } from './item-price-view';
import { OfferingGroup } from './offering-group';

export function HospitalOfferings({
  ykiho,
  categoryCodes,
  item: mapItem,
  itemName,
  fieldName,
  onOpenItem,
}: {
  ykiho: string;
  categoryCodes: readonly string[] | null;
  /** 지도에서 보던 항목이 있으면 그 항목(과 같은 분류)을 맨 앞에 두고 상세 링크에도 실어 보낸다. */
  item: string | null;
  itemName: string;
  fieldName: string | null;
  /** 항목 가격 카드를 열 때 부른다(시트 스크롤을 맨 위로). */
  onOpenItem: () => void;
}) {
  const t = useTranslations('map.hospital');
  const tActions = useTranslations('common.actions');
  const offerings = useQuery(hospitalQueries.offerings(ykiho));
  const [item, setItem] = useState<string | null>(null);
  const [showAllFields, setShowAllFields] = useState(false);

  if (item) {
    return (
      <ItemPriceView ykiho={ykiho} item={item} onBack={() => setItem(null)} />
    );
  }
  if (offerings.isPending) {
    return (
      <div aria-hidden="true" className="flex flex-col gap-3 py-4 px-page">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }
  if (offerings.isError) {
    return (
      <div className="flex flex-col items-start gap-3 py-4 px-page">
        <p className="text-body">{t('offeringsError')}</p>
        <Button
          variant="outline"
          size="md"
          isLoading={offerings.isFetching}
          onClick={() => void offerings.refetch()}
        >
          {tActions('retry')}
        </Button>
      </div>
    );
  }
  const all = offerings.data;
  const isFiltered = categoryCodes !== null && !showAllFields;
  const sorted = sortOfferings(
    isFiltered ? filterOfferings(all, categoryCodes) : all,
  );
  const pinned = sorted.find((offering) => offering.npayCode === mapItem);
  const visible = pinned
    ? [
        pinned,
        ...sorted.filter(
          (offering) =>
            offering !== pinned &&
            offering.categoryName === pinned.categoryName,
        ),
        ...sorted.filter(
          (offering) => offering.categoryName !== pinned.categoryName,
        ),
      ]
    : sorted;

  return (
    <div className="flex flex-col gap-5 pt-2 px-page pb-6">
      <div className="flex flex-col gap-1">
        <h3 className="text-subheading">
          {t('offeringsTitle', { count: visible.length })}
        </h3>
        {categoryCodes !== null && fieldName && (
          <p className="flex flex-wrap items-center gap-x-2 text-body-sm text-text-secondary">
            {isFiltered && t('fieldOnly', { field: fieldName })}
            <button
              type="button"
              onClick={() => setShowAllFields((value) => !value)}
              className="min-h-11 text-label text-primary-text hover:underline"
            >
              {isFiltered ? t('showAllFields') : t('showFewer')}
            </button>
          </p>
        )}
      </div>
      {mapItem && !pinned && visible.length > 0 && (
        <p className="text-body-sm text-text-secondary">
          {t('noItemPrice', { item: itemName })}
        </p>
      )}
      {visible.length === 0 ? (
        <p className="text-body-sm text-text-secondary">{t('noOfferings')}</p>
      ) : (
        groupByCategory(visible).map((group) => (
          <OfferingGroup
            key={group.name}
            name={group.name}
            offerings={group.offerings}
            onSelect={(code) => {
              setItem(code);
              onOpenItem();
              requestAnimationFrame(() =>
                document
                  .getElementById('selected-item')
                  ?.focus({ preventScroll: true }),
              );
            }}
          />
        ))
      )}
      <Button asChild variant="outline" size="md" className="w-full">
        <Link href={hospitalHref(ykiho, pinned ? mapItem : null)}>
          {t('detail')}
        </Link>
      </Button>
    </div>
  );
}
