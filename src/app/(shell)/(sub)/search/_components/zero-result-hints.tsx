'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { Building2, LayoutGrid } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { HOME_CATEGORIES } from '@/features/npay/catalog';
import {
  regionQuery,
  type ServiceRegion,
  sidoCodesOf,
} from '@/features/regions/service-region';
import { searchQueries, totalCount } from '@/features/search/queries';

import { SuggestionButtons } from './suggestion-buttons';
import { suggestionHref } from './suggestion-href';

/** 주 버튼은 하나만 두며, 병원 결과가 있으면 그것이고 없으면 검색어와 맞는 홈 분야다. */
export function ZeroResultHints({
  keyword,
  region,
}: {
  keyword: string;
  region: ServiceRegion;
}) {
  const t = useTranslations('search.zeroHints');
  const tCategory = useTranslations('home.categories');
  const hospitals = useInfiniteQuery(
    searchQueries.hospitals({ keyword, sidoCodes: sidoCodesOf(region) }),
  );
  const hospitalCount = hospitals.data
    ? (totalCount(hospitals.data.pages) ?? 0)
    : 0;
  const compact = keyword.replace(/\s+/g, '');
  const category = HOME_CATEGORIES.find((entry) => {
    const label = tCategory(entry.id).replace(/\s+/g, '');
    return label
      .split('·')
      .some((part) => part.includes(compact) || compact.includes(part));
  });
  const categoryLink = category && (
    <Link
      href={{
        pathname: '/search',
        query: { category: category.id, ...regionQuery(region) },
      }}
    >
      <LayoutGrid aria-hidden="true" />
      {t('category', { name: tCategory(category.id) })}
    </Link>
  );

  return (
    <>
      {hospitalCount > 0 ? (
        <Button asChild variant="primary" size="md">
          <Link href={suggestionHref('hospital', keyword, region)}>
            <Building2 aria-hidden="true" />
            {t('hospitals', { count: hospitalCount })}
          </Link>
        </Button>
      ) : (
        categoryLink && (
          <Button asChild variant="tint" size="md">
            {categoryLink}
          </Button>
        )
      )}
      {hospitalCount > 0 && categoryLink && (
        <Button asChild variant="ghost" size="md">
          {categoryLink}
        </Button>
      )}
      <SuggestionButtons
        links={hospitalCount > 0 ? ['category'] : ['category', 'hospital']}
        keyword={keyword}
        region={region}
        hasMain={hospitalCount > 0 || Boolean(category)}
      />
    </>
  );
}
