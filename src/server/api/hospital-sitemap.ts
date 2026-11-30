import 'server-only';

import type { ApiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { unwrap } from '@/lib/api/unwrap';

import { createPublicApi } from './public-client';

/** 백엔드가 한 번에 허용하는 최대 크기다. */
const PAGE_SIZE = 5_000;

export type HospitalSitemapEntry =
  components['schemas']['HospitalSitemapResponse'];

const sitemapApi = createPublicApi({ revalidate: 86_400, timeoutMs: 10_000 });

/** 가격이 있는 병원(ykiho 순)을 limit까지 읽는다. 첫 페이지로 전체 페이지 수를 알고 나머지를 함께 읽는다. 실패하면 던진다. */
export async function listHospitalEntries(
  limit: number,
  client: ApiClient = sitemapApi,
) {
  const readPage = (page: number) =>
    unwrap(
      client.GET('/api/hospitals/sitemap', {
        params: { query: { pageQuery: { page, size: PAGE_SIZE } } },
      }),
    );
  const first = await readPage(0);
  const pageCount = Math.min(first.totalPages, Math.ceil(limit / PAGE_SIZE));
  const rest = await Promise.all(
    Array.from({ length: Math.max(pageCount - 1, 0) }, (_, index) =>
      readPage(index + 1),
    ),
  );
  return [first, ...rest].flatMap((page) => page.content).slice(0, limit);
}
