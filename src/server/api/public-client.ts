import 'server-only';

import createClient from 'openapi-fetch';

import { env } from '@/env';
import type { ApiClient } from '@/lib/api/client';
import { serializeQuery } from '@/lib/api/query';
import type { paths } from '@/lib/api/schema';
import { SECRET_HEADER } from '@/server/bff/upstream';

/** 병원·항목 상세처럼 자주 바뀌지 않는 공개 조회를 Next 데이터 캐시에 두는 시간(초). */
const DETAIL_REVALIDATE_SECONDS = 300;

/** 서버 렌더가 백엔드를 오래 기다리지 않게 끊고, 실패하면 브라우저가 다시 읽는다. */
const PUBLIC_TIMEOUT_MS = 5_000;

/** 쿠키·Authorization 없는 익명 호출이라 최근 본 기록이 남지 않아 사용자와 상관없이 같은 답을 캐시해도 된다. */
export function createPublicApi({
  revalidate,
  timeoutMs = PUBLIC_TIMEOUT_MS,
}: {
  revalidate: number;
  timeoutMs?: number;
}): ApiClient {
  return createClient<paths>({
    baseUrl: new URL(env.NEXT_PUBLIC_API_URL).origin,
    querySerializer: serializeQuery,
    /** 비밀값만 보내고 사용자 IP는 보내지 않아, 백엔드가 서버 렌더를 한 IP의 과다 요청으로 막지 않게 한다. */
    headers: {
      accept: 'application/json',
      ...(env.BFF_SHARED_SECRET && { [SECRET_HEADER]: env.BFF_SHARED_SECRET }),
    },
    fetch: (request) =>
      fetch(request, {
        signal: AbortSignal.timeout(timeoutMs),
        next: { revalidate },
        redirect: 'manual',
      }),
  });
}

export const publicApi = createPublicApi({
  revalidate: DETAIL_REVALIDATE_SECONDS,
});
