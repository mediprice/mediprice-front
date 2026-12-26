import { useTranslations } from 'next-intl';

import { Skeleton } from '@/components/ui/skeleton';

import { ItemPriceSkeleton } from './item-row';

/** 첫 페이지를 불러오는 동안 목록 자리를 잡는다. 묶음 머리와 행은 실제 ItemRow·HospitalCard와 같은 높이다. */
export function ListSkeleton({
  rows = 5,
  variant = 'item',
}: {
  rows?: number;
  variant?: 'item' | 'hospital';
}) {
  const t = useTranslations('common.status');
  return (
    <div aria-busy="true" className="space-y-2 lg:space-y-3">
      <span className="sr-only">{t('loading')}</span>
      {variant === 'item' ? (
        <>
          <div className="flex min-h-6 items-center pt-2">
            <Skeleton className="h-4 w-40" />
          </div>
          <ul className="divide-y divide-hairline">
            {Array.from({ length: rows }, (_, index) => (
              <li key={index} className="flex min-h-18 items-center gap-3 py-3">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Skeleton className="h-5.5 w-1/2" />
                  <Skeleton className="h-4.75 w-20 lg:h-5" />
                </div>
                <ItemPriceSkeleton />
                <Skeleton className="size-5 shrink-0 rounded-full" />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <ul className="divide-y divide-hairline">
          {Array.from({ length: rows }, (_, index) => (
            <li key={index} className="flex items-center gap-2 py-3.5">
              <div className="min-w-0 flex-1 space-y-1">
                <Skeleton className="h-6.5 w-1/2" />
                <Skeleton className="h-5.75 w-1/3" />
                {/** 주소는 모바일에서 대개 두 줄이다. */}
                <div className="space-y-1">
                  <Skeleton className="h-4.25 w-full lg:h-4.75 lg:w-3/4" />
                  <Skeleton className="h-4.25 w-1/3 lg:hidden" />
                </div>
              </div>
              <Skeleton className="mx-2.5 size-6 shrink-0 rounded-full" />
              <Skeleton className="size-5 shrink-0 rounded-full" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
