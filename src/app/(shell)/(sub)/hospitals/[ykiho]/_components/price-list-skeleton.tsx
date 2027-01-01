import { Skeleton } from '@/components/ui/skeleton';

const SKELETON_ROWS = 8;

/** 첫 페이지와 같은 행 모양으로 자리를 잡아, 목록이 채워질 때 아래 구역이 화면 안에서 밀려나지 않게 한다. */
export function PriceListSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-2">
      <Skeleton className="h-5.5 w-24" />
      <div className="flex flex-col divide-y divide-hairline">
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <div key={index} className="py-1">
            <div className="flex flex-col gap-0.5 py-3">
              <div className="flex items-start justify-between gap-3">
                <Skeleton className="my-0.5 h-4.5 w-3/5" />
                <Skeleton className="my-0.5 h-4.5 w-16" />
              </div>
              <Skeleton className="my-0.5 h-3.75 w-2/5 min-w-24" />
              <Skeleton className="my-0.5 h-3.75 w-24" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
