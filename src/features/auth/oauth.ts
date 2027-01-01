import { env } from '@/env';
import { BFF_BASE } from '@/lib/api/paths';

import { sanitizeReturnPath } from './return-path';

const CALLBACK_PATH = '/oauth/callback';
const LOGIN_START_PATH = `${BFF_BASE}/session/login`;

/** BFF가 로그인 요청 확인 값을 쿠키에 심어야 해서 로그인은 BFF를 거쳐 시작한다. */
export function loginStartHref(returnTo: string | null) {
  const safeReturnTo = sanitizeReturnPath(returnTo);
  return safeReturnTo
    ? `${LOGIN_START_PATH}?${new URLSearchParams({ return_to: safeReturnTo })}`
    : LOGIN_START_PATH;
}

/** 백엔드가 로그인 실패를 돌려줄 때와 같은 모양의 콜백 주소. */
export function loginErrorUrl(
  origin: string,
  error: string,
  returnTo: string | null,
) {
  const url = new URL(CALLBACK_PATH, origin);
  const safeReturnTo = sanitizeReturnPath(returnTo);
  url.hash = new URLSearchParams({
    error,
    ...(safeReturnTo && { returnTo: safeReturnTo }),
  }).toString();
  return url.href;
}

/** 백엔드는 허용한 출처의 콜백과 안전한 return_to만 받고, 모르는 값은 무시한다. */
export function loginUrl({
  origin,
  returnTo,
  loginState,
}: {
  origin?: string;
  returnTo?: string | null;
  loginState?: string;
} = {}) {
  const url = new URL('/oauth2/authorization/google', env.NEXT_PUBLIC_API_URL);
  if (origin) {
    url.searchParams.set('redirect_uri', new URL(CALLBACK_PATH, origin).href);
  }
  const safeReturnTo = sanitizeReturnPath(returnTo);
  if (safeReturnTo) url.searchParams.set('return_to', safeReturnTo);
  if (loginState) url.searchParams.set('login_state', loginState);
  return url.href;
}

/** returnTo는 백엔드가 fragment로 돌려준 경로를 다시 검증한 값이다. */
export type CallbackResult =
  | {
      ok: true;
      /** BFF가 백엔드에서 토큰으로 바꿀 일회용 로그인 코드. */
      credential: { code: string };
      loginState: string;
      returnTo: string | null;
    }
  | { ok: false; code: string; returnTo: string | null };

/** fragment는 `#code=…&loginState=…` 또는 `#error=…`이고, loginState는 BFF가 심은 쿠키와 대조한다. */
export function parseOAuthCallbackHash(hash: string): CallbackResult {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const returnTo = sanitizeReturnPath(params.get('returnTo'));

  const error = params.get('error');
  if (error) return { ok: false, code: error, returnTo };

  const code = params.get('code');
  if (!code) return { ok: false, code: 'MISSING_CODE', returnTo };

  const loginState = params.get('loginState');
  if (!loginState) return { ok: false, code: 'MISSING_LOGIN_STATE', returnTo };

  return { ok: true, credential: { code }, loginState, returnTo };
}
