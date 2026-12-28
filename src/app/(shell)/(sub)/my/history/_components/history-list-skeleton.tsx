import { useTranslations } from 'next-intl';

import { Skeleton } from '@/components/ui/skeleton';

export function HistoryListSkeleton() {
  const t = useTranslations('common.status');
  return (
    <div role="status" className="flex flex-col gap-4">
      <div className="flex gap-2">
        {[0, 1, 2].map((index) => (
          <Skeleton key={index} className="h-9 w-16 rounded-full" />
        ))}
      </div>
      <ul className="divide-y divide-hairline">
        {[0, 1, 2].map((index) => (
          <li key={index} className="space-y-1.5 py-3.5">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-56 max-w-full" />
          </li>
        ))}
      </ul>
      <span className="sr-only">{t('loading')}</span>
    </div>
  );
}
