import { useTranslations } from 'next-intl';

import { Skeleton } from '@/components/ui/skeleton';

/** 실제 줄(이름·주소 두 줄과 버튼 줄, 사이 실선)과 같은 모양이라 불러온 뒤 덜컹이지 않는다. */
export function FavoriteListSkeleton() {
  const t = useTranslations('common.status');
  return (
    <div role="status">
      <Skeleton className="h-7 w-24" />
      {/** 비교함 띠 자리. */}
      <div className="mt-2 flex min-h-17 items-center border-b border-hairline">
        <Skeleton className="h-4 w-48 max-w-full" />
      </div>
      <ul className="mt-1 divide-y divide-hairline">
        {[0, 1, 2].map((index) => (
          <li key={index} className="flex flex-col gap-2.5 py-3.5">
            <div className="space-y-1.5 pt-0.5">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-56 max-w-full" />
            </div>
            <Skeleton className="h-9 w-20 rounded-full" />
          </li>
        ))}
      </ul>
      <span className="sr-only">{t('loading')}</span>
    </div>
  );
}
