import 'server-only';

import { createHash } from 'node:crypto';

import { type RefreshResult, refreshSession } from './refresh-session';

type Refresh = (
  refreshToken: string | undefined,
  incoming: Headers,
) => Promise<RefreshResult>;

/** 백엔드가 Refresh를 회전시키므로 같은 Refresh의 재발급은 이 인스턴스에서 한 번만 부르고 결과를 나눈다. */
export function coalesceRefresh(
  refresh: Refresh,
  { graceMs = 3_000 }: { graceMs?: number } = {},
): Refresh {
  const inFlight = new Map<string, Promise<RefreshResult>>();
  /** 회전 직후 늦게 온 요청은 새 토큰 없이 'rotated'만 받아 이긴 쪽의 새 쿠키를 지우지 않는다(토큰은 저장하지 않는다). */
  const rotated = new Set<string>();

  function markRotated(key: string) {
    rotated.add(key);
    setTimeout(() => rotated.delete(key), graceMs).unref?.();
  }

  return (refreshToken, incoming) => {
    if (!refreshToken) return refresh(refreshToken, incoming);

    const key = createHash('sha256').update(refreshToken).digest('hex');
    if (rotated.has(key)) return Promise.resolve({ status: 'rotated' });

    let pending = inFlight.get(key);
    if (!pending) {
      pending = refresh(refreshToken, incoming)
        .then((result) => {
          if (result.status === 'ok') markRotated(key);
          return result;
        })
        .finally(() => inFlight.delete(key));
      inFlight.set(key, pending);
    }
    return pending;
  };
}

export const refreshSessionOnce = coalesceRefresh(refreshSession);
