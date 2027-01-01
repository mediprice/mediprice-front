import { Skeleton } from '@/components/ui/skeleton';

import { RegionComparisonSkeleton } from './region-comparison';
import { VISIBLE_VARIANTS } from './variant-picker';

/** 가격·비교·세부 항목 행·최신 가격 확인 버튼·비교 링크까지 실제 카드와 같은 높이로 자리를 잡는다. */
export function SelectedItemSkeleton({ rowCount }: { rowCount: number }) {
  return (
    <div aria-hidden="true" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <Skeleton className="my-1 h-6.5 w-40" />
        <Skeleton className="my-0.5 h-3.75 w-56 max-w-full" />
      </div>
      <RegionComparisonSkeleton />
      {rowCount > 1 && (
        <div className="flex flex-col">
          <Skeleton className="mb-2 h-4.75 w-20" />
          <div className="flex flex-col divide-y divide-hairline border-y border-hairline">
            {Array.from(
              { length: Math.min(rowCount, VISIBLE_VARIANTS) },
              (_, index) => (
                <div
                  key={index}
                  className="flex min-h-12 items-center gap-3 px-3.5 py-2.5"
                >
                  <Skeleton className="size-5 rounded-full" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <Skeleton className="my-0.5 h-4.5 w-3/5" />
                    <span className="flex items-center justify-between gap-3">
                      <Skeleton className="h-3.5 w-24" />
                      <Skeleton className="my-0.5 h-4.5 w-16" />
                    </span>
                  </span>
                </div>
              ),
            )}
          </div>
        </div>
      )}
      <Skeleton className="h-4.75 w-52 max-w-full" />
      <div className="flex flex-col gap-1.5">
        <Skeleton className="h-11 w-full rounded-lg lg:w-48" />
        <Skeleton className="h-4.75 w-64 max-w-full" />
      </div>
      <Skeleton className="h-11 w-40" />
    </div>
  );
}
