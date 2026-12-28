import { SearchX } from 'lucide-react';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

import { PageContainer } from '@/components/layout/page-container';
import { SubTopBar } from '@/components/layout/sub-top-bar';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';

/** 항목·병원 주소가 없을 때 셸(내비·푸터) 안에서 보여 주고, 다시 찾을 길(검색·홈)을 먼저 둔다. 본문 main은 하위 레이아웃이 감싼다. */
export async function SubNotFound({ kind }: { kind: 'item' | 'hospital' }) {
  const [t, tMeta, barTitle] = await Promise.all([
    getTranslations('errors.page.notFound'),
    getTranslations('metadata'),
    kind === 'item'
      ? getTranslations('items').then((tItems) => tItems('topBar.title'))
      : getTranslations('hospitals.detail').then((tHosp) =>
          tHosp('topBarTitle'),
        ),
  ]);
  const title = t(kind === 'item' ? 'itemTitle' : 'hospitalTitle');
  return (
    <>
      {/** not-found 파일은 metadata를 낼 수 없어, 탭 제목이 서비스 이름만 남지 않게 직접 둔다. */}
      <title>{tMeta('titleTemplate').replace('%s', title)}</title>
      {/** 상단 바는 화면 이름을, 본문 h1은 무슨 일인지를 말해 같은 말이 두 번 나오지 않게 한다. */}
      <SubTopBar title={barTitle} backHref="/" />
      <PageContainer className="pt-4 pb-section lg:pt-10">
        <EmptyState
          titleAs="h1"
          icon={<SearchX />}
          title={title}
          description={t(
            kind === 'item' ? 'itemDescription' : 'hospitalDescription',
          )}
          action={
            <>
              <Button asChild variant="tint" size="md">
                <Link
                  href={
                    kind === 'item'
                      ? '/search'
                      : { pathname: '/search', query: { type: 'hospital' } }
                  }
                >
                  {t('search')}
                </Link>
              </Button>
              <Button asChild variant="ghost" size="md">
                <Link href="/">{t('home')}</Link>
              </Button>
            </>
          }
        />
      </PageContainer>
    </>
  );
}
