'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useOptimistic, useTransition } from 'react';

import type { QueueFilters } from './queue-filters';

/** 서버가 새 searchParams로 다시 그릴 때까지 고른 값을 먼저 보여 주고 바로 불러온다. */
export function useQueueFilters<Filters extends QueueFilters<string>>(
  filters: Filters,
  buildHref: (filters: Filters) => Route,
) {
  const router = useRouter();
  const [isNavigating, startTransition] = useTransition();
  const [current, setCurrent] = useOptimistic(filters);

  function apply(next: Filters) {
    startTransition(() => {
      setCurrent(next);
      router.replace(buildHref(next), { scroll: false });
    });
  }

  return { current, isNavigating, apply };
}
