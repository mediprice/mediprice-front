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

/** 목록이 있으면 빈 비교함도 같은 높이로 자리를 잡아, 띠가 생기며 줄이 밀려 잘못 눌리지 않게 한다. */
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
