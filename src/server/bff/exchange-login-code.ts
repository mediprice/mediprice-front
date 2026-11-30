import 'server-only';

import { env } from '@/env';

import type { Tokens } from './cookies';
import { jsonHeaders, tokenResponseSchema } from './refresh-session';
import { callBackend, SECRET_HEADER } from './upstream';

export type ExchangeResult =
  | { status: 'ok'; tokens: Tokens }
  /** 코드가 없거나 만료·사용됐거나 확인 값이 다르다(백엔드는 비밀값이 없으면 403). 다시 로그인해야 한다. */
  | { status: 'rejected' }
  | { status: 'unavailable' };

/** 콜백의 일회용 로그인 코드를 BFF 비밀값과 함께 백엔드에서 토큰으로 바꾼다. 코드만 새어도 비밀값 없이는 쓸 수 없다. */
export async function exchangeLoginCode(
  body: { code: string; loginState: string },
  incoming: Headers,
  sharedSecret: string | undefined = env.BFF_SHARED_SECRET,
): Promise<ExchangeResult> {
  const headers = jsonHeaders(incoming);
  if (sharedSecret) headers.set(SECRET_HEADER, sharedSecret);

  const response = await callBackend(
    new URL('/api/auth/exchange', env.NEXT_PUBLIC_API_URL),
    { method: 'POST', headers, body: JSON.stringify(body) },
  );
  if (response.status >= 400 && response.status < 500) {
    await response.body?.cancel();
    return { status: 'rejected' };
  }
  if (!response.ok) return { status: 'unavailable' };

  const parsed = tokenResponseSchema.safeParse(
    await response.json().catch(() => null),
  );
  return parsed.success
    ? { status: 'ok', tokens: parsed.data }
    : { status: 'unavailable' };
}
