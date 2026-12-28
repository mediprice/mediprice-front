'use client';

import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

import { Button } from '@/components/ui/button';
import { MAX_COMPARE } from '@/features/comparison/compare-params';
import {
  buildBasketHref,
  useCompareHydrated,
  useCompareStore,
} from '@/features/comparison/compare-store';
import { cn } from '@/lib/utils';

/**
 * 탭 화면에는 하단 비교함이 없어서, 관심에서 담은 병원은 목록 위 띠에서 비교하러 간다. 비교함을 불러오는 일도 여기서 한다.
 * 목록이 있으면 비교함이 비어 있어도 같은 높이로 자리를 잡아 둔다. '비교'를 눌렀을 때 띠가 생기며 줄이 밀리면, 같은 자리의 다음 누름이 줄 링크에 맞기 때문이다.
 */
export function FavoritesCompareBand({ reserve }: { reserve: boolean }) {
  const t = useTranslations('library.favorites.compare');
  const isHydrated = useCompareHydrated();
  const hospitals = useCompareStore((state) => state.hospitals);
  useEffect(() => {
    if (!useCompareStore.persist.hasHydrated()) {
      void useCompareStore.persist.rehydrate();
    }
  }, []);
  if (!reserve && (!isHydrated || hospitals.length === 0)) return null;
  const canCompare = hospitals.length >= 2;

  return (
    <div
      className={cn(
        'mt-2 flex min-h-17 items-center justify-between gap-3 border-b border-hairline py-3 text-text-primary',
        !isHydrated && 'invisible',
      )}
    >
      <p className="min-w-0 flex-1 text-body-sm">
        <span className="text-label-bold">
          {t('count', { count: hospitals.length, max: MAX_COMPARE })}
        </span>{' '}
        {!canCompare && (
          <span className="text-text-secondary">
            {t('needMore', { count: 2 - hospitals.length })}
          </span>
        )}
      </p>
      {canCompare && (
        <Button asChild variant="tint" size="sm">
          <Link href={buildBasketHref(hospitals)}>
            {t('go')}
            <ChevronRight aria-hidden="true" />
          </Link>
        </Button>
      )}
    </div>
  );
}
