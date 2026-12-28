import { HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';

import { openGraphFor } from '@/app/_components/open-graph';
import { PageContainer } from '@/components/layout/page-container';
import { env } from '@/env';
import { HomeTour } from '@/features/onboarding/components/home-tour';
import { JsonLd, siteJsonLd } from '@/features/seo/json-ld';
import { ClientMessages } from '@/i18n/client-messages';
import { fetchPopularItems, fetchSiteStats } from '@/server/api/home-data';

import { FaqSection } from './_components/faq-section';
import { FieldList } from './_components/field-list';
import { HomeAsk } from './_components/home-ask';
import { PopularItems } from './_components/popular-items';
import {
  POPULAR_ROW_COUNT,
  popularCodesOf,
  prefetchPopularPrices,
} from './_components/popular-prices';
import { RecentItemChips } from './_components/recent-item-chips';
import { TrustSection } from './_components/trust-section';

/** 홈은 제목 틀(%s | Mediprice) 없이 서비스 이름과 하는 일을 함께 쓴다. */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('metadata');
  return {
    title: { absolute: t('homeTitle') },
    alternates: { canonical: '/' },
    /** 화면이 openGraph를 정하면 루트의 opengraph-image도 빠지므로 같은 그림을 다시 단다. */
    openGraph: {
      ...openGraphFor('/', t('title')),
      images: [
        {
          url: '/opengraph-image',
          width: 1200,
          height: 630,
          alt: t('ogImage.alt'),
        },
      ],
    },
  };
}

/** 통계·인기 순위·카드 가격은 서버에서 읽어 넘긴다(10분 캐시). 실패하면 각각 숫자 없이, 고른 목록으로, 브라우저가 읽어 그린다. */
export default async function HomePage() {
  const ranked = fetchPopularItems(POPULAR_ROW_COUNT).then((items) =>
    items.map(({ npayCode, name }) => ({ code: npayCode, name })),
  );
  const [stats, popular, prices, tMeta] = await Promise.all([
    fetchSiteStats(),
    ranked,
    ranked.then((rows) => prefetchPopularPrices(popularCodesOf(rows))),
    getTranslations('metadata'),
  ]);
  return (
    <ClientMessages
      namespaces={[
        'home.popular',
        'home.recent',
        'home.ask',
        'home.location',
        'search.form',
        'home.tour',
      ]}
    >
      <JsonLd
        graph={siteJsonLd({
          url: env.NEXT_PUBLIC_SITE_URL,
          name: tMeta('title'),
          description: tMeta('description'),
        })}
      />
      {/** 모바일은 상자 없이 흰 바탕에 구역을 띠로 나누고, 데스크톱은 왼쪽 묻는 칸과 오른쪽 자주 찾는 항목을 선으로 나눈다. */}
      {/** 띠가 화면 끝까지 닿도록 두 구역을 따로 가운데 정렬하고, lg에서만 한 격자로 묶는다. */}
      <div className="bg-bg">
        <div className="lg:mx-auto lg:grid lg:max-w-page lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start lg:gap-12 lg:py-14 lg:px-page">
          <PageContainer className="flex min-w-0 flex-col gap-4 pt-5 pb-6 md:max-w-2xl lg:max-w-none lg:gap-5 lg:px-0 lg:py-0">
            <HomeAsk />
            <RecentItemChips />
          </PageContainer>
          <div className="min-w-0 border-t-[10px] border-surface lg:border-t-0 lg:border-l lg:border-hairline lg:pl-12">
            <PageContainer className="py-5 md:max-w-2xl lg:max-w-none lg:px-0 lg:py-0">
              <HydrationBoundary state={prices}>
                <PopularItems ranked={popular} />
              </HydrationBoundary>
            </PageContainer>
          </div>
        </div>
      </div>
      <Suspense>
        <HomeTour />
      </Suspense>
      <div className="border-t-[10px] border-surface bg-bg">
        <PageContainer className="py-section">
          <FieldList />
        </PageContainer>
      </div>
      <TrustSection stats={stats} />
      <FaqSection />
    </ClientMessages>
  );
}
