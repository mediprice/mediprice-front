import { Skeleton } from '@/components/ui/skeleton';

export function PriceListSkeleton() {
  return (
    <ul aria-busy="true" className="flex flex-col divide-y divide-hairline">
      {Array.from({ length: 5 }, (_, index) => (
        <li
          key={index}
          className="flex items-start justify-between gap-3 pt-3.5 pb-2 xl:py-3"
        >
          <span className="flex flex-col gap-1.5">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-9 w-32 xl:hidden" />
          </span>
          <Skeleton className="h-7 w-24" />
        </li>
      ))}
    </ul>
  );
}
