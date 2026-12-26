import type { UseQueryResult } from '@tanstack/react-query';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import {
  Breadcrumb,
  BreadcrumbCurrent,
  BreadcrumbLink,
} from '@/components/layout/breadcrumb';
import { PageContainer } from '@/components/layout/page-container';
import { SectionHeader } from '@/components/ui/section-header';
import { Skeleton } from '@/components/ui/skeleton';
import { HOME_CATEGORIES } from '@/features/npay/catalog';
import { CategoryTile } from '@/features/npay/components/category-tile';
import {
  regionQuery,
  type ServiceRegion,
} from '@/features/regions/service-region';
import { otherCategories } from '@/features/search/category-tree';
import type { components } from '@/lib/api/schema';
import { cn } from '@/lib/utils';

import { KeepPhrase } from './keep-phrase';
import { ResultsError } from './results-error';

type NpayCategory = components['schemas']['NpayCategoryResponse'];

const HOME_CODES = HOME_CATEGORIES.flatMap(({ categoryCodes }) => [
  ...categoryCodes,
]);

/** 분류는 상자 없이 구분선 목록으로 둔다(시안 C). 자주 찾는 분야는 홈 분야 목록과 같은 줄이다. */
const ROW =
  '-mx-2 flex min-h-14 items-center gap-3 rounded-xl px-2 py-3 hover:bg-surface active:bg-surface';

/** 전체 분류(category=all). 홈 분야 다섯 개를 먼저, 나머지 공식 대분류는 가나다순으로 보여 준다. */
export function CategoryRoot({
  categories,
  region,
}: {
  categories: UseQueryResult<NpayCategory[]>;
  region: ServiceRegion;
}) {
  const t = useTranslations('search.category');
  const tCrumb = useTranslations('search.breadcrumb');
  const tHome = useTranslations('home.categories');
  const others = categories.data
    ? otherCategories(categories.data, HOME_CODES)
    : undefined;

  return (
    <>
      <PageContainer className="space-y-2 pt-5 pb-4 md:max-w-2xl lg:max-w-page lg:pt-4 lg:pb-6">
        <Breadcrumb>
          <BreadcrumbLink href="/">{tCrumb('home')}</BreadcrumbLink>
          <BreadcrumbCurrent>{t('root')}</BreadcrumbCurrent>
        </Breadcrumb>
        <h1 className="text-title">{t('root')}</h1>
        <p className="text-body-sm text-text-secondary">
          {t('rootDescription')}
        </p>
      </PageContainer>

      <div className="flex-1 border-t-[10px] border-surface bg-bg lg:border-t-0">
        <PageContainer className="space-y-8 pt-5 pb-section md:max-w-2xl lg:max-w-page lg:pt-2">
          <section
            aria-labelledby="search-home-categories"
            className="space-y-3"
          >
            <SectionHeader id="search-home-categories" title={t('popular')} />
            <ul className="grid md:grid-cols-2 md:gap-x-8 lg:grid-cols-3 lg:gap-x-12 [&>li]:border-b [&>li]:border-hairline">
              {HOME_CATEGORIES.map(({ id }) => (
                <li key={id}>
                  <Link
                    href={{
                      pathname: '/search',
                      query: { category: id, ...regionQuery(region) },
                    }}
                    className={cn(ROW, 'min-h-16')}
                  >
                    <CategoryTile kind={id} />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-body font-semibold">
                        <KeepPhrase text={t(`home.${id}`)} />
                      </span>
                      <span className="text-body-sm text-text-secondary">
                        {tHome(`hints.${id}`)}
                      </span>
                    </span>
                    <ChevronRight
                      aria-hidden="true"
                      className="size-5 shrink-0 text-text-tertiary"
                      strokeWidth={1.75}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="search-other-categories"
            className="space-y-3"
          >
            <SectionHeader
              id="search-other-categories"
              title={t('others')}
              className="items-center"
              action={
                others ? (
                  <span className="text-label text-text-tertiary">
                    {t('othersCount', { count: others.length })}
                  </span>
                ) : (
                  <Skeleton className="h-5 w-10" />
                )
              }
            />
            {categories.isError ? (
              <ResultsError
                error={categories.error}
                isRetrying={categories.isFetching}
                onRetry={() => void categories.refetch()}
              />
            ) : (
              <ul className="grid md:grid-cols-2 md:gap-x-8 lg:grid-cols-3 lg:gap-x-12 [&>li]:border-b [&>li]:border-hairline">
                {others
                  ? others.map((category) => (
                      <li key={category.code}>
                        <Link
                          href={{
                            pathname: '/search',
                            query: {
                              category: 'all',
                              code: category.code,
                              ...regionQuery(region),
                            },
                          }}
                          className={ROW}
                        >
                          <span className="min-w-0 flex-1 text-body">
                            {category.name}
                          </span>
                          <ChevronRight
                            aria-hidden="true"
                            className="size-5 shrink-0 text-text-tertiary"
                            strokeWidth={1.75}
                          />
                        </Link>
                      </li>
                    ))
                  : Array.from({ length: 8 }, (_, index) => (
                      <li key={index} className={ROW}>
                        <Skeleton className="h-5 w-2/3" />
                      </li>
                    ))}
              </ul>
            )}
          </section>
        </PageContainer>
      </div>
    </>
  );
}
