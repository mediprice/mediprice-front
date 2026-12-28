import { Search, TrendingUp } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

import { RecentItemChips } from '@/app/(shell)/(tabs)/_components/recent-item-chips';
import { PageContainer } from '@/components/layout/page-container';
import { SubTopBar } from '@/components/layout/sub-top-bar';
import { Chip } from '@/components/ui/chip';
import { EmptyState } from '@/components/ui/empty-state';
import { findHomeCategory, POPULAR_ITEMS } from '@/features/npay/catalog';
import { parseSearchParams } from '@/features/search/search-params';
import { fetchPopularItems } from '@/server/api/home-data';

import { CategoryView } from './_components/category-view';
import { HospitalSearchView } from './_components/hospital-search-view';
import { ItemSearchView } from './_components/item-search-view';
import { SearchHeader } from './_components/search-header';
import { SearchSuggestions } from './_components/search-suggestions';
import { SuggestionButtons } from './_components/suggestion-buttons';

export async function generateMetadata({
  searchParams,
}: PageProps<'/search'>): Promise<Metadata> {
  const t = await getTranslations('search.metadata');
  const state = parseSearchParams(await searchParams);
  if (state.mode === 'category') return { title: t('category') };
  if (state.mode === 'prompt') return { title: t('title') };
  return { title: t('titleWithQuery', { query: state.keyword }) };
}

const POPULAR_CHIP_COUNT = 6;

async function popularChips(
  tItems: Awaited<ReturnType<typeof getTranslations<'home.popular.items'>>>,
) {
  const ranked = await fetchPopularItems(POPULAR_CHIP_COUNT);
  return ranked.length >= POPULAR_CHIP_COUNT
    ? ranked.map(({ npayCode, name }) => ({ code: npayCode, name }))
    : POPULAR_ITEMS.map(({ id, code }) => ({
        code,
        name: tItems(`${id}.name`),
      }));
}

/** S-02 검색 결과. URL(type·q·region·category·code)이 화면 상태 전부라 그대로 공유할 수 있다. */
export default async function SearchPage({
  searchParams,
}: PageProps<'/search'>) {
  const state = parseSearchParams(await searchParams);
  const t = await getTranslations('search');

  if (state.mode === 'category') {
    const home = state.category ? findHomeCategory(state.category) : undefined;
    return (
      <>
        <SubTopBar title={t('topBar.category')} backHref="/" />
        <SearchHeader
          type="item"
          keyword=""
          region={state.region}
          className="hidden lg:block"
        />
        <CategoryView
          home={home && { id: home.id, codes: home.categoryCodes }}
          code={state.code}
          region={state.region}
        />
      </>
    );
  }

  const type = state.mode === 'prompt' ? state.type : state.mode;
  const keyword = state.mode === 'prompt' ? '' : state.keyword;
  /** 검색어를 쓰기 전에는 많이 본 항목을 권한다. 순위가 모자라면 홈과 같이 고른 목록을 쓴다. */
  const popular =
    state.mode === 'prompt' && type === 'item'
      ? await popularChips(await getTranslations('home.popular.items'))
      : [];
  return (
    <>
      <SubTopBar
        title={
          state.mode === 'prompt' ? t('topBar.search') : t('topBar.results')
        }
        backHref="/"
        showSearch={false}
      />
      <SearchHeader
        type={type}
        keyword={keyword}
        region={state.region}
        current={
          state.mode === 'prompt'
            ? t('breadcrumb.search')
            : t('breadcrumb.results')
        }
      />

      {state.mode === 'item' && (
        <ItemSearchView
          keyword={keyword}
          region={state.region}
          aside={
            <SearchSuggestions
              links={['category', 'hospital']}
              keyword={keyword}
              region={state.region}
              title={t('suggestions.title')}
              showPriceNotice
            />
          }
        />
      )}

      {state.mode === 'hospital' && (
        <HospitalSearchView
          keyword={keyword}
          region={state.region}
          aside={
            <SearchSuggestions
              links={['category', 'item']}
              keyword={keyword}
              region={state.region}
              title={t('suggestions.hospitalTitle')}
            />
          }
          emptyActions={
            <SuggestionButtons
              links={['item']}
              keyword={keyword}
              region={state.region}
            />
          }
        />
      )}

      {state.mode === 'prompt' && (
        <PageContainer className="pb-section">
          <h1 className="sr-only">{t('topBar.search')}</h1>
          <div className="flex flex-col gap-5 pt-5 empty:hidden">
            <RecentItemChips />
            {popular.length > 0 && (
              <section
                aria-labelledby="search-popular-title"
                className="flex flex-col gap-2"
              >
                <h2
                  id="search-popular-title"
                  className="flex min-h-9 items-center gap-1 text-caption-strong text-text-secondary"
                >
                  <TrendingUp aria-hidden="true" className="size-4" />
                  {t('prompt.popularTitle')}
                </h2>
                <ul className="flex flex-wrap gap-2">
                  {popular.map((item) => (
                    <li key={item.code} className="min-w-0">
                      <Chip asChild className="max-w-full">
                        <Link href={`/items/${encodeURIComponent(item.code)}`}>
                          <span className="truncate">{item.name}</span>
                        </Link>
                      </Chip>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
          <EmptyState
            icon={<Search />}
            title={t('prompt.title')}
            description={
              type === 'item'
                ? t('prompt.itemDescription')
                : t('prompt.hospitalDescription')
            }
            action={
              <SuggestionButtons
                links={['category']}
                keyword=""
                region={state.region}
              />
            }
          />
        </PageContainer>
      )}
    </>
  );
}
