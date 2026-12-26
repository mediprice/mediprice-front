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

/**
 * 항목이 0건일 때의 다음 행동. 주 버튼은 하나만 둔다: 같은 말로 찾은 병원이 있으면 병원 결과, 없고 검색어가 홈 분야 이름과 맞으면 그 분야.
 * 나머지는 글자 버튼으로 쌓고, 주 버튼과 같은 곳으로 가는 '병원 이름으로 검색'은 뺀다.
 */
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
