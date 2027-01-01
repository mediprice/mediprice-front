'use client';

import { Scale } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import {
  buildBasketHref,
  useCompareHydrated,
  useCompareStore,
} from '@/features/comparison/compare-store';

import { CompareSkeleton } from './compare-skeleton';

export function CompareEmpty() {
  const t = useTranslations('comparison.empty');
  const router = useRouter();
  const isHydrated = useCompareHydrated();
  const hospitals = useCompareStore((state) => state.hospitals);
  const basketHref =
    isHydrated && hospitals.length >= 2 ? buildBasketHref(hospitals) : null;

  useEffect(() => {
    if (basketHref) router.replace(basketHref, { scroll: false });
  }, [basketHref, router]);

  if (!isHydrated || basketHref) return <CompareSkeleton columns={2} />;

  return (
    <EmptyState
      className="-mt-3 lg:-mt-2"
      icon={<Scale />}
      title={t('title')}
      description={t('description')}
      action={
        <Button asChild variant="tint" size="md">
          <Link href="/search">{t('search')}</Link>
        </Button>
      }
    />
  );
}
