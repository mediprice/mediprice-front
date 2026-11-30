import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import {
  clearSessionCookies,
  readTokens,
  setSessionCookies,
  type Tokens,
} from '@/server/bff/cookies';
import { exchangeLoginCode } from '@/server/bff/exchange-login-code';
import {
  clearLoginStateCookie,
  matchesLoginState,
} from '@/server/bff/login-state';
import {
  errorResponse,
  forbidden,
  jsonNoStore,
  unavailable,
} from '@/server/bff/responses';
import { revokeSession } from '@/server/bff/revoke-session';
import { readSessionUser } from '@/server/bff/session-user';
import { isSameOrigin } from '@/server/bff/upstream';

const loginStateSchema = z.string().min(1).max(256);

const signInSchema = z.union([
  z.object({ code: z.string().min(1).max(256), loginState: loginStateSchema }),
  /** 백엔드 #40 배포 후 토큰 fragment 처리 제거. */
  z.object({
    accessToken: z.string().min(1),
    refreshToken: z.string().min(1),
    expiresIn: z.number().int().positive(),
    loginState: loginStateSchema,
  }),
]);

/** 로그인 직후 콜백 페이지가 넘긴 일회용 코드를 토큰으로 바꿔 httpOnly 쿠키로 저장한다. 로그인 요청 확인 값 쿠키는 결과와 관계없이 지운다. */
export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return forbidden();

  const response = await signIn(request);
  clearLoginStateCookie(response);
  return response;
}

/** 이 브라우저가 시작한 로그인(확인 값 일치)일 때만 세션을 만든다. */
async function signIn(request: NextRequest) {
  const parsed = signInSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return errorResponse(400, 'INVALID_INPUT', '잘못된 요청입니다.');
  }
  const { loginState, ...credential } = parsed.data;
  if (!matchesLoginState(request, loginState)) {
    return errorResponse(
      403,
      'LOGIN_STATE_MISMATCH',
      '로그인 요청을 확인할 수 없습니다.',
    );
  }

  let tokens: Tokens;
  if ('code' in credential) {
    const result = await exchangeLoginCode(
      { code: credential.code, loginState },
      request.headers,
    );
    if (result.status === 'rejected') {
      return errorResponse(
        401,
        'LOGIN_CODE_INVALID',
        '로그인을 완료할 수 없습니다. 다시 로그인해 주세요.',
      );
    }
    if (result.status === 'unavailable') return unavailable();
    tokens = result.tokens;
  } else {
    tokens = credential;
  }

  const response = jsonNoStore({ authenticated: true });
  setSessionCookies(response, tokens);
  return response;
}

/**
 * 재발급은 브라우저가 POST /bff/session/refresh 한 곳으로만 하게 해, API 401의 재발급과 겹쳐 같은 Refresh를 두 번 쓰지 않게 한다.
 * Access가 있으면 내 정보까지 읽어 함께 돌려준다. 읽지 못하면 user 없이 답하고 브라우저가 따로 읽는다.
 */
export async function GET(request: NextRequest) {
  const { accessToken, refreshToken } = readTokens(request);
  if (accessToken) {
    const user = await readSessionUser(accessToken, request.headers);
    return jsonNoStore(
      user ? { authenticated: true, user } : { authenticated: true },
    );
  }
  if (!refreshToken) return jsonNoStore({ authenticated: false });
  return jsonNoStore({ authenticated: false, refreshable: true });
}

/** 백엔드 폐기에 실패해도 이 브라우저의 쿠키는 지운다. */
export async function DELETE(request: NextRequest) {
  if (!isSameOrigin(request)) return forbidden();

  const { refreshToken } = readTokens(request);
  if (refreshToken) await revokeSession(refreshToken, request.headers);

  const response = new NextResponse(null, {
    status: 204,
    headers: { 'Cache-Control': 'no-store' },
  });
  clearSessionCookies(response);
  return response;
}
