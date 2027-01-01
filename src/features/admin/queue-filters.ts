import { z } from 'zod';

import { firstParam } from '@/lib/search-params';

/** URL의 page는 사람이 읽는 1부터, 백엔드는 0부터 센다. */
export type QueueFilters<Status extends string> = {
  status: Status;
  page: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

const DEFAULT_PAGE = 1;
/** 백엔드가 허용하는 page 범위 안에서 터무니없는 값을 막는다. */
const MAX_PAGE = 10_000;

/** 잘못된 URL 값은 오류 대신 기본값으로, 여러 번 온 값은 첫 값으로 읽는다. */
export function createQueueFilters<
  const Statuses extends readonly [string, ...string[]],
  Path extends string,
>(statuses: Statuses, defaultStatus: Statuses[number], pathname: Path) {
  type Filters = QueueFilters<Statuses[number]>;

  const searchSchema = z.object({
    status: z.preprocess(firstParam, z.enum(statuses).catch(defaultStatus)),
    page: z.preprocess(
      firstParam,
      z.coerce.number().int().min(1).max(MAX_PAGE).catch(DEFAULT_PAGE),
    ),
  });

  return {
    parse(searchParams: SearchParams): Filters {
      return searchSchema.parse({
        status: searchParams.status,
        page: searchParams.page ?? DEFAULT_PAGE,
      });
    },
    /** 기본값은 주소에서 뺀다. */
    buildHref(filters: Filters): Path | `${Path}?${string}` {
      const params = new URLSearchParams();
      if (filters.status !== defaultStatus) {
        params.set('status', filters.status);
      }
      if (filters.page !== DEFAULT_PAGE) {
        params.set('page', String(filters.page));
      }
      const search = params.toString();
      return search ? `${pathname}?${search}` : pathname;
    },
  };
}
