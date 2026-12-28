import { HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { PageContainer } from '@/components/layout/page-container';
import { SubTopBar } from '@/components/layout/sub-top-bar';
import { env } from '@/env';
import { formatItemPath } from '@/features/npay/item-name';
import { parsePriceFilters } from '@/features/npay/price-filters';
import { breadcrumbJsonLd, JsonLd } from '@/features/seo/json-ld';
import { ClientMessages } from '@/i18n/client-messages';
import { fetchSiteStats } from '@/server/api/home-data';

import { FilterColumn } from './_components/filter-column';
import {
  loadDefaultSummary,
  loadItem,
  prefetchItemPage,
} from './_components/item-data';
import { ItemGate } from './_components/item-gate';
import { ItemHeader, SourceLine } from './_components/item-header';
import { buildItemMetadata } from './_components/item-metadata';
import { ItemViewSwitch } from './_components/item-view-switch';
import { MobileToolbar } from './_components/mobile-toolbar';
import { PriceResults } from './_components/price-results';
import { PriceSummary } from './_components/price-summary';

export async function generateMetadata({
  params,
}: PageProps<'/items/[code]'>): Promise<Metadata> {
  const { code } = await params;
  const [item, summary, t, tRegion, tMeta] = await Promise.all([
    loadItem(code),
    loadDefaultSummary(code),
    getTranslations('items.metadata'),
    getTranslations('common.region'),
    getTranslations('metadata'),
  ]);
  return buildItemMetadata({
    siteName: tMeta('title'),
    code,
    item,
    summary,
    regionLabel: tRegion('metro'),
    t,
  });
}

/** 상세·요약·가격 첫 묶음을 서버에서 익명으로 읽어 HTML에 담고, 브라우저는 같은 키로 이어받아 바로 그린다. */
export default async function ItemPricePage({
  params,
  searchParams,
}: PageProps<'/items/[code]'>) {
  const { code } = await params;
  const filters = parsePriceFilters(await searchParams);
  const [state, t, stats, item, tMeta] = await Promise.all([
    prefetchItemPage(code, filters),
    getTranslations('items'),
    fetchSiteStats(),
    loadItem(code),
    getTranslations('metadata'),
  ]);

  return (
    <ClientMessages
      namespaces={[
        'items',
        'map.entry',
        'map.card',
        'map.locationConsent',
        'map.mapControls',
        'legal.document',
        'common.sheet',
      ]}
    >
      {item && (
        <JsonLd
          graph={[
            breadcrumbJsonLd([
              { name: tMeta('title'), url: env.NEXT_PUBLIC_SITE_URL },
              {
                name: formatItemPath(item.name, item.mdivName),
                url: `${env.NEXT_PUBLIC_SITE_URL}/items/${encodeURIComponent(code)}`,
              },
            ]),
          ]}
        />
      )}
      <SubTopBar title={t('topBar.title')} backHref="/" />
      <HydrationBoundary state={state}>
        <ItemGate code={code}>
          <ItemViewSwitch
            code={code}
            header={
              <ItemHeader
                code={code}
                region={filters.region}
                dataDate={stats?.dataDate ?? null}
              />
            }
            note={<SourceLine dataDate={stats?.dataDate ?? null} />}
            lead={
              <>
                <div className="bg-bg">
                  <PageContainer className="flex flex-col gap-3 py-4 md:max-w-2xl lg:max-w-page lg:gap-5 lg:pt-10 lg:pb-6">
                    <ItemHeader
                      code={code}
                      region={filters.region}
                      dataDate={stats?.dataDate ?? null}
                    />
                    <PriceSummary
                      code={code}
                      filters={filters}
                      className="flex lg:hidden"
                    />
                    <SourceLine
                      dataDate={stats?.dataDate ?? null}
                      className="lg:hidden"
                    />
                  </PageContainer>
                </div>
                <MobileToolbar code={code} filters={filters} />
              </>
            }
          >
            <div className="flex-1 border-surface bg-bg lg:border-t-[10px]">
              <PageContainer className="flex flex-col gap-4 pt-2 pb-section md:max-w-2xl lg:max-w-page lg:flex-row lg:items-start lg:gap-8 lg:pt-8">
                <FilterColumn code={code} filters={filters} />
                <div className="flex min-w-0 flex-1 flex-col gap-4 lg:gap-6">
                  <PriceSummary
                    code={code}
                    filters={filters}
                    className="hidden lg:flex"
                  />
                  <PriceResults code={code} filters={filters} />
                </div>
              </PageContainer>
            </div>
          </ItemViewSwitch>
        </ItemGate>
      </HydrationBoundary>
    </ClientMessages>
  );
}
