import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { SectionHeader } from '@/components/ui/section-header';
import { POPULAR_ITEMS } from '@/features/npay/catalog';
import { CategoryTile } from '@/features/npay/components/category-tile';
import { PopularItemPrice } from '@/features/npay/components/popular-item-card';

import { POPULAR_ROW_COUNT } from './popular-prices';

type RankedItem = { code: string; name: string };

/** ranked는 최근 30일 로그인 이용자가 많이 본 항목(서버가 읽어 넘긴다). 모바일은 3개, md 4개, xl부터 6개를 보여 준다. */
export function PopularItems({
  ranked = [],
}: {
  ranked?: readonly RankedItem[];
}) {
  const t = useTranslations('home');
  const isRanked = ranked.length >= POPULAR_ROW_COUNT;
  const rows = isRanked
    ? ranked.slice(0, POPULAR_ROW_COUNT).map(({ code, name }) => {
        const curated = POPULAR_ITEMS.find((item) => item.code === code);
        return {
          code,
          name,
          category: curated?.category,
          description: curated
            ? t(`popular.items.${curated.id}.description`)
            : null,
        };
      })
    : POPULAR_ITEMS.map((item) => ({
        code: item.code,
        name: t(`popular.items.${item.id}.name`),
        category: item.category,
        description: t(`popular.items.${item.id}.description`),
      }));
  const List = isRanked ? 'ol' : 'ul';
  const viewAll = (
    <Link
      href={{ pathname: '/search', query: { category: 'all' } }}
      className="inline-flex min-h-11 items-center gap-1 text-label-bold text-text-primary hover:text-primary-text"
    >
      {t('popular.viewAll')}
      <ChevronRight aria-hidden="true" className="size-4" />
    </Link>
  );

  return (
    <section aria-labelledby="home-popular" className="flex flex-col gap-3">
      <SectionHeader
        id="home-popular"
        title={t('popular.title')}
        description={
          isRanked ? t('popular.rankedDescription') : t('popular.description')
        }
        action={<div className="hidden md:block">{viewAll}</div>}
      />
      {/** 시안 C: 상자 대신 구분선 목록. 분야 색 타일, 이름과 한 줄 설명, 오른쪽에 평균 가격 하나만 둬서 무엇을 누르는지 바로 보이게 한다. */}
      <List className="flex flex-col divide-y divide-hairline">
        {rows.map((item, index) => (
          <li key={item.code}>
            <Link
              href={`/items/${item.code}`}
              className="-mx-2 flex min-h-18 items-center gap-3 rounded-xl px-2 py-3 hover:bg-surface active:bg-surface"
            >
              {isRanked && (
                <span className="w-5 shrink-0 text-center text-label-bold text-primary-text tabular-nums">
                  {index + 1}
                  <span className="sr-only">
                    {t('popular.rank', { rank: index + 1 })}
                  </span>
                </span>
              )}
              <CategoryTile kind={item.category ?? 'all'} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-body font-semibold break-keep">
                  {item.name}
                </span>
                {item.description && (
                  <span className="line-clamp-1 text-body-sm text-text-secondary">
                    {item.description}
                  </span>
                )}
              </span>
              <PopularItemPrice code={item.code} />
              <ChevronRight
                aria-hidden="true"
                className="size-5 shrink-0 text-text-tertiary"
              />
            </Link>
          </li>
        ))}
      </List>
      <div className="md:hidden">{viewAll}</div>
    </section>
  );
}
