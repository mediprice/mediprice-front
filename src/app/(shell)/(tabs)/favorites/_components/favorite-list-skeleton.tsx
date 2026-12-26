import { useTranslations } from 'next-intl';

import { Skeleton } from '@/components/ui/skeleton';

export function FavoriteListSkeleton() {
  const t = useTranslations('common.status');
  return (
    <div role="status" className="flex flex-col gap-4">
      <Skeleton className="h-6 w-24" />
      {[0, 1, 2].map((index) => (
        <Skeleton key={index} className="h-20 w-full rounded-lg" />
      ))}
      <span className="sr-only">{t('loading')}</span>
    </div>
  );
}
