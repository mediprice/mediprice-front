import 'server-only';

import { Search, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

import { PageContainer } from '@/components/layout/page-container';
import { Chip } from '@/components/ui/chip';
import { EmptyState } from '@/components/ui/empty-state';
import { POPULAR_ITEMS } from '@/features/npay/catalog';
import type { ServiceRegion } from '@/features/regions/service-region';
import { fetchPopularItems } from '@/server/api/home-data';

import { SuggestionButtons } from './suggestion-buttons';

const POPULAR_CHIP_COUNT = 6;

/** 순위가 모자라면 홈과 같이 고른 목록을 쓴다. */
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

export async function SearchPrompt({
  type,
  region,
}: {
  type: 'item' | 'hospital';
  region: ServiceRegion;
}) {
  const t = await getTranslations('search');
  const popular =
    type === 'item'
      ? await popularChips(await getTranslations('home.popular.items'))
      : [];

  return (
    <PageContainer className="pb-section">
      <h1 className="sr-only">{t('topBar.search')}</h1>
      <div className="flex flex-col gap-5 pt-5 empty:hidden">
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
          <SuggestionButtons links={['category']} keyword="" region={region} />
        }
      />
    </PageContainer>
  );
}
