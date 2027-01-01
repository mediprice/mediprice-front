import 'server-only';

import { env } from '@/env';

import { isTimeout } from './upstream';

const LIVENESS_TIMEOUT_MS = 2_000;

/** 느릴 뿐이면(제한 시간 초과) 로그인을 막지 않도록 연결 실패나 5xx일 때만 true이며, DB를 깨우지 않는 liveness만 본다. */
export async function isBackendDown() {
  try {
    const response = await fetch(
      new URL('/actuator/health/liveness', env.NEXT_PUBLIC_API_URL),
      {
        cache: 'no-store',
        redirect: 'manual',
        signal: AbortSignal.timeout(LIVENESS_TIMEOUT_MS),
      },
    );
    return response.status >= 500;
  } catch (error) {
    return !isTimeout(error);
  }
}
